//! Local-first policy foundation. No HTTP client, DNS resolver, media engine or peer worker.
//! A consent records intent; it cannot make an unavailable transport available.
use sc_mfd_domain::ScenarioFrame;
use serde::Serialize;
use serde_json::Value;
use std::{
    collections::{BTreeMap, VecDeque},
    fmt,
    sync::{Arc, Condvar, Mutex},
    time::{Duration, Instant},
};

const MAX_GRANTS: usize = 64;
const MAX_EVENTS: usize = 64;
const MAX_TTL: Duration = Duration::from_secs(3600);

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Sensitivity {
    PublicReference,
    UserAuthoredShareable,
    LocalPersonal,
    Secret,
}

/// Opaque data: no caller-supplied sensitivity label, blanket Serialize or raw-value getter.
/// Game/log/OCR inputs always use `from_game`; `map` and `combine` cannot lower taint.
pub struct Classified<T> {
    value: T,
    sensitivity: Sensitivity,
}

impl<T> fmt::Debug for Classified<T> {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("Classified")
            .field("sensitivity", &self.sensitivity)
            .field("value", &"[REDACTED]")
            .finish()
    }
}

impl<T> Classified<T> {
    pub fn from_game(value: T) -> Self {
        Self {
            value,
            sensitivity: Sensitivity::LocalPersonal,
        }
    }
    /// Only use at the deliberate manual-entry boundary, never on copied game data.
    fn from_user_input(value: T) -> Self {
        Self {
            value,
            sensitivity: Sensitivity::UserAuthoredShareable,
        }
    }
    pub fn secret(value: T) -> Self {
        Self {
            value,
            sensitivity: Sensitivity::Secret,
        }
    }
    pub fn sensitivity(&self) -> Sensitivity {
        self.sensitivity
    }
    pub fn map<U>(self, transform: impl FnOnce(T) -> U) -> Classified<U> {
        Classified {
            value: transform(self.value),
            sensitivity: self.sensitivity,
        }
    }
    pub fn combine<U, V>(
        self,
        other: Classified<U>,
        transform: impl FnOnce(T, U) -> V,
    ) -> Classified<V> {
        Classified {
            value: transform(self.value, other.value),
            sensitivity: self.sensitivity.max(other.sensitivity),
        }
    }
}

impl<T: Serialize> Classified<T> {
    pub fn own_pc_json(&self) -> Result<Value, Denial> {
        if self.sensitivity == Sensitivity::Secret {
            return Err(Denial::SensitiveData);
        }
        serde_json::to_value(&self.value).map_err(|_| Denial::InvalidPayload)
    }
}

/// Only this finite user-authored DTO is eligible for a future peer export.
/// No sender telemetry, position, session state, token, URL or arbitrary JSON fields.
#[derive(Serialize)]
pub struct ManualNote {
    text: String,
}
impl Classified<ManualNote> {
    pub fn manual_note(text: String) -> Result<Self, Denial> {
        if text.is_empty() || text.chars().count() > 2000 {
            return Err(Denial::InvalidPayload);
        }
        Ok(Self::from_user_input(ManualNote { text }))
    }
    pub fn peer_json(&self, policy: &Policy, consent: &Consent) -> Result<Value, Denial> {
        if self.sensitivity != Sensitivity::UserAuthoredShareable {
            return Err(Denial::SensitiveData);
        }
        policy.authorize(consent, Capability::PeerSession)?;
        serde_json::to_value(&self.value).map_err(|_| Denial::InvalidPayload)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Capability {
    LanDevices,
    PublicData,
    Updates,
    PeerSession,
    PeerInfrastructure,
    Microphone,
    Discord,
}

impl Capability {
    pub const ALL: [Self; 7] = [
        Self::LanDevices,
        Self::PublicData,
        Self::Updates,
        Self::PeerSession,
        Self::PeerInfrastructure,
        Self::Microphone,
        Self::Discord,
    ];
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Denial {
    SensitiveData,
    InvalidPayload,
    InvalidConsent,
    ExpiredOrRevoked,
    MissingConsent,
    TransportUnavailable,
    MethodForbidden,
    DestinationForbidden,
    BodyForbidden,
    RedirectForbidden,
    NonSyntheticSource,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Endpoint {
    UexCommodities,
    UexTerminals,
    ProjectRelease,
}

impl Endpoint {
    fn match_exact(url: &str) -> Result<Self, Denial> {
        // Byte-exact constants: variants, userinfo, IPs, query strings, ports and redirects fail.
        // These are policy candidates only; this crate contains no HTTP transport.
        match url {
            "https://api.uexcorp.uk/2.0/commodities/" => Ok(Self::UexCommodities),
            "https://api.uexcorp.uk/2.0/terminals/" => Ok(Self::UexTerminals),
            "https://api.github.com/repos/cmcintosh/sc-mfd/releases/latest" => {
                Ok(Self::ProjectRelease)
            }
            _ => Err(Denial::DestinationForbidden),
        }
    }
    fn capability(self) -> Capability {
        match self {
            Self::ProjectRelease => Capability::Updates,
            _ => Capability::PublicData,
        }
    }
}

type Close = Box<dyn FnOnce() + Send>;
struct Grant {
    capability: Capability,
    expires: Instant,
    state: Mutex<GrantState>,
}
struct GrantState {
    revoked: bool,
    resources: Vec<Close>,
}
impl Grant {
    fn cancel(&self) {
        let resources = {
            let mut state = self.state.lock().expect("grant mutex");
            state.revoked = true;
            std::mem::take(&mut state.resources)
        };
        // Future transport hooks must only signal cancellation/close, never wait for a worker.
        // A failed cleanup must not skip other independent resources.
        for close in resources {
            let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(close));
        }
    }
    fn active(&self) -> bool {
        if Instant::now() >= self.expires {
            self.cancel();
        }
        self.live()
    }
    // Pure inspection: never invoke cancellation while holding the policy mutex.
    fn live(&self) -> bool {
        Instant::now() < self.expires && !self.state.lock().expect("grant mutex").revoked
    }
}

/// Opaque in-process consent handle, not an HTTP credential or a serializable token.
#[derive(Clone)]
pub struct Consent {
    id: u64,
    grant: Arc<Grant>,
}
impl fmt::Debug for Consent {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("Consent([REDACTED])")
    }
}

#[derive(Clone)]
pub struct Policy(Arc<Core>);
struct Core {
    inner: Mutex<Inner>,
    wake: Arc<Wake>,
}
#[derive(Default)]
struct Wake {
    state: Mutex<(u64, bool)>, // change generation, stopped
    changed: Condvar,
}
impl Wake {
    fn notify(&self) {
        self.state.lock().expect("scheduler mutex").0 += 1;
        self.changed.notify_one();
    }
}
impl Drop for Core {
    fn drop(&mut self) {
        self.wake.state.lock().expect("scheduler mutex").1 = true;
        self.wake.changed.notify_one();
        // Shutdown is synchronous; the scheduler holds no strong reference while waiting.
        let grants = self
            .inner
            .get_mut()
            .expect("policy mutex")
            .grants
            .values()
            .cloned()
            .collect::<Vec<_>>();
        for grant in grants {
            grant.cancel();
        }
    }
}
struct Inner {
    next_id: u64,
    grants: BTreeMap<u64, Arc<Grant>>,
    sequence: u64,
    events: VecDeque<Event>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Event {
    sequence: u64,
    capability: Option<Capability>,
    result: Denial,
}
impl fmt::Debug for Event {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("Event")
            .field("sequence", &self.sequence)
            .field("capability", &self.capability)
            .field("result", &self.result)
            .finish()
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CapabilityStatus {
    capability: Capability,
    consented: bool,
    available: bool,
}
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Snapshot {
    pub protocol_version: u8,
    pub mode: &'static str,
    pub capabilities: Vec<CapabilityStatus>,
    pub active_external_connections: usize,
    pub recent_events: Vec<Event>,
}

impl Default for Policy {
    fn default() -> Self {
        let wake = Arc::new(Wake::default());
        let core = Arc::new(Core {
            inner: Mutex::new(Inner {
                next_id: 1,
                grants: BTreeMap::new(),
                sequence: 0,
                events: VecDeque::new(),
            }),
            wake: wake.clone(),
        });
        let weak = Arc::downgrade(&core);
        // Exactly one scheduler per policy, shared by all clones; never one per grant.
        std::thread::Builder::new()
            .name("sc-mfd-consent-expiry".into())
            .spawn(move || {
                loop {
                    let generation = {
                        let state = wake.state.lock().expect("scheduler mutex");
                        if state.1 {
                            break;
                        }
                        state.0
                    };
                    let Some(core) = weak.upgrade() else {
                        break;
                    };
                    let grants = core
                        .inner
                        .lock()
                        .expect("policy mutex")
                        .grants
                        .values()
                        .cloned()
                        .collect::<Vec<_>>();
                    let mut wait = MAX_TTL;
                    for grant in grants {
                        if grant.active() {
                            wait =
                                wait.min(grant.expires.saturating_duration_since(Instant::now()));
                        }
                    }
                    drop(core);
                    let state = wake.state.lock().expect("scheduler mutex");
                    if state.1 {
                        break;
                    }
                    if state.0 == generation {
                        drop(
                            wake.changed
                                .wait_timeout(state, wait)
                                .expect("scheduler wait"),
                        );
                    }
                }
            })
            .expect("consent scheduler");
        Self(core)
    }
}

impl Policy {
    /// Trusted host API only. No HTTP/IPC grant mutation is exposed by the simulator.
    /// Consent is independent per capability and expires; no shipped transport is activated.
    pub fn record_consent(&self, capability: Capability, ttl: Duration) -> Result<Consent, Denial> {
        if ttl.is_zero() || ttl > MAX_TTL {
            return Err(Denial::InvalidConsent);
        }
        let grant = Arc::new(Grant {
            capability,
            expires: Instant::now() + ttl,
            state: Mutex::new(GrantState {
                revoked: false,
                resources: Vec::new(),
            }),
        });
        self.expire();
        let id = {
            let mut inner = self.0.inner.lock().expect("policy mutex");
            inner.grants.retain(|_, g| g.live());
            if inner.grants.len() >= MAX_GRANTS {
                return Err(Denial::InvalidConsent);
            }
            let id = inner.next_id;
            inner.next_id += 1;
            inner.grants.insert(id, grant.clone());
            id
        };
        self.0.wake.notify();
        Ok(Consent { id, grant })
    }
    pub fn revoke(&self, consent: &Consent) -> Result<(), Denial> {
        let grant = self.owned_grant(consent)?;
        grant.cancel();
        self.0.wake.notify();
        Ok(())
    }
    pub fn stop_sharing(&self) {
        let grants = self
            .0
            .inner
            .lock()
            .expect("policy mutex")
            .grants
            .values()
            .cloned()
            .collect::<Vec<_>>();
        for grant in grants {
            grant.cancel();
        }
        self.0.wake.notify();
    }
    fn expire(&self) {
        let grants = self
            .0
            .inner
            .lock()
            .expect("policy mutex")
            .grants
            .values()
            .cloned()
            .collect::<Vec<_>>();
        for grant in grants {
            grant.active();
        }
    }
    fn owned_grant(&self, consent: &Consent) -> Result<Arc<Grant>, Denial> {
        self.0
            .inner
            .lock()
            .expect("policy mutex")
            .grants
            .get(&consent.id)
            .filter(|g| Arc::ptr_eq(g, &consent.grant))
            .cloned()
            .ok_or(Denial::MissingConsent)
    }
    pub fn authorize(&self, consent: &Consent, capability: Capability) -> Result<(), Denial> {
        let grant = self.owned_grant(consent)?;
        if grant.capability != capability {
            return self.deny(Some(capability), Denial::MissingConsent);
        }
        if !grant.active() {
            return self.deny(Some(capability), Denial::ExpiredOrRevoked);
        }
        self.deny(Some(capability), Denial::TransportUnavailable)
    }
    fn deny<T>(&self, capability: Option<Capability>, result: Denial) -> Result<T, Denial> {
        let mut inner = self.0.inner.lock().expect("policy mutex");
        inner.sequence += 1;
        let event = Event {
            sequence: inner.sequence,
            capability,
            result,
        };
        inner.events.push_back(event);
        if inner.events.len() > MAX_EVENTS {
            inner.events.pop_front();
        }
        Err(result)
    }
    pub fn reject_unavailable(&self) -> Denial {
        self.deny::<()>(None, Denial::TransportUnavailable)
            .unwrap_err()
    }
    pub fn reject_transport(&self, capability: Capability) -> Denial {
        self.deny::<()>(Some(capability), Denial::TransportUnavailable)
            .unwrap_err()
    }
    /// No arbitrary body is accepted; exact public GET endpoints only, before availability check.
    pub fn check_public_request(
        &self,
        consent: &Consent,
        method: &str,
        url: &str,
        body: Option<&[u8]>,
    ) -> Result<Endpoint, Denial> {
        if method != "GET" {
            return self.deny(None, Denial::MethodForbidden);
        }
        if body.is_some() {
            return self.deny(None, Denial::BodyForbidden);
        }
        let endpoint = match Endpoint::match_exact(url) {
            Ok(e) => e,
            Err(e) => return self.deny(None, e),
        };
        self.authorize(consent, endpoint.capability())?;
        Ok(endpoint)
    }
    pub fn reject_redirect(&self) -> Denial {
        self.deny::<()>(None, Denial::RedirectForbidden)
            .unwrap_err()
    }
    pub fn snapshot(&self) -> Snapshot {
        self.expire();
        let inner = self.0.inner.lock().expect("policy mutex");
        Snapshot {
            protocol_version: 1,
            mode: "local",
            capabilities: Capability::ALL
                .into_iter()
                .map(|capability| CapabilityStatus {
                    capability,
                    consented: inner
                        .grants
                        .values()
                        .any(|g| g.capability == capability && g.live()),
                    available: false,
                })
                .collect(),
            active_external_connections: 0,
            recent_events: inner.events.iter().cloned().collect(),
        }
    }
    /// Current display boundary: only the validated, compiled-in synthetic frame shape is public.
    pub fn check_simulator_frame(&self, frame: &ScenarioFrame) -> Result<(), Denial> {
        let value = serde_json::to_value(frame).map_err(|_| Denial::InvalidPayload)?;
        fn check(value: &Value) -> bool {
            match value {
                Value::Object(fields) => {
                    let metadata_ok = !fields.contains_key("origin")
                        || (fields.get("origin").and_then(Value::as_str) == Some("simulator")
                            && fields.get("sensitivity").and_then(Value::as_str)
                                == Some("public_reference")
                            && fields.get("sourceVersion").and_then(Value::as_str)
                                == Some("sc-mfd.synthetic.v1"));
                    metadata_ok && fields.values().all(check)
                }
                Value::Array(values) => values.iter().all(check),
                _ => true,
            }
        }
        if frame.state.mode != "simulator" || !check(&value) {
            return self.deny(None, Denial::NonSyntheticSource);
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::{
        io::{Read, Write},
        net::{Shutdown, TcpListener, TcpStream},
        sync::atomic::{AtomicBool, Ordering},
    };

    #[test]
    fn classified_values_keep_taint_and_redact_debug() {
        let data = Classified::from_game(
            serde_json::json!({"origin":"user","sensitivity":"public_reference","secret":"test-canary"}),
        );
        assert_eq!(data.sensitivity(), Sensitivity::LocalPersonal);
        assert!(!format!("{data:?}").contains("test-canary"));
        let derived = data
            .map(|v| v["secret"].as_str().unwrap().to_string())
            .combine(Classified::from_user_input("manual"), |a, b| {
                format!("{a}-{b}")
            });
        assert_eq!(derived.sensitivity(), Sensitivity::LocalPersonal);
        let policy = Policy::default();
        let consent = policy
            .record_consent(Capability::PeerSession, Duration::from_secs(1))
            .unwrap();
        let derived_note = derived.combine(
            Classified::manual_note("manual".into()).unwrap(),
            |_, note| note,
        );
        assert_eq!(
            derived_note.peer_json(&policy, &consent),
            Err(Denial::SensitiveData)
        );
        assert_eq!(
            Classified::manual_note("manual".into())
                .unwrap()
                .peer_json(&policy, &consent),
            Err(Denial::TransportUnavailable)
        );
        let secret = Classified::secret("test-canary");
        assert_eq!(secret.own_pc_json(), Err(Denial::SensitiveData));
        assert_eq!(
            secret.map(|_| "harmless-looking").sensitivity(),
            Sensitivity::Secret
        );
    }

    #[test]
    fn consents_are_scoped_expiring_owned_and_cannot_enable_missing_transports() {
        let policy = Policy::default();
        let public = policy
            .record_consent(Capability::PublicData, Duration::from_secs(1))
            .unwrap();
        assert_eq!(
            policy.authorize(&public, Capability::Updates),
            Err(Denial::MissingConsent)
        );
        assert_eq!(
            policy.authorize(&public, Capability::PublicData),
            Err(Denial::TransportUnavailable)
        );
        assert_eq!(
            Policy::default().authorize(&public, Capability::PublicData),
            Err(Denial::MissingConsent)
        );
        for capability in Capability::ALL {
            let consent = policy
                .record_consent(capability, Duration::from_secs(1))
                .unwrap();
            assert_eq!(
                policy.authorize(&consent, capability),
                Err(Denial::TransportUnavailable)
            );
        }
        policy.stop_sharing();
        assert_eq!(
            policy.authorize(&public, Capability::PublicData),
            Err(Denial::ExpiredOrRevoked)
        );
        let short = policy
            .record_consent(Capability::PublicData, Duration::from_millis(10))
            .unwrap();
        std::thread::sleep(Duration::from_millis(30));
        assert_eq!(
            policy.authorize(&short, Capability::PublicData),
            Err(Denial::ExpiredOrRevoked)
        );
    }

    #[test]
    fn requests_and_redirects_fail_before_any_transport_and_ledger_is_redacted() {
        let policy = Policy::default();
        let consent = policy
            .record_consent(Capability::PublicData, Duration::from_secs(1))
            .unwrap();
        assert_eq!(
            policy.check_public_request(
                &consent,
                "POST",
                "https://api.uexcorp.uk/2.0/commodities/",
                None
            ),
            Err(Denial::MethodForbidden)
        );
        for url in [
            "https://test-canary.invalid/",
            "https://api.uexcorp.uk/2.0/commodities/?secret=test-canary",
            "https://api.uexcorp.uk@evil.invalid/",
            "http://127.0.0.1/",
            "https://[::1]/",
        ] {
            assert_eq!(
                policy.check_public_request(&consent, "GET", url, None),
                Err(Denial::DestinationForbidden)
            );
        }
        assert_eq!(
            policy.check_public_request(
                &consent,
                "GET",
                "https://api.uexcorp.uk/2.0/commodities/",
                Some(b"test-canary")
            ),
            Err(Denial::BodyForbidden)
        );
        assert_eq!(
            policy.check_public_request(
                &consent,
                "GET",
                "https://api.uexcorp.uk/2.0/commodities/",
                None
            ),
            Err(Denial::TransportUnavailable)
        );
        assert_eq!(policy.reject_redirect(), Denial::RedirectForbidden);
        for _ in 0..100 {
            policy.reject_transport(Capability::PeerInfrastructure);
        }
        let snapshot = policy.snapshot();
        assert_eq!(snapshot.recent_events.len(), MAX_EVENTS);
        assert!(
            !serde_json::to_string(&snapshot)
                .unwrap()
                .contains("test-canary")
        );
        assert!(!format!("{:?}", snapshot.recent_events).contains("test-canary"));
    }

    #[test]
    fn altered_synthetic_metadata_cannot_be_exported_as_public() {
        let policy = Policy::default();
        let mut frame = sc_mfd_domain::frame("flight", 0).unwrap();
        policy.check_simulator_frame(&frame).unwrap();
        frame.state.actor.as_mut().unwrap().health.origin = "game_api".into();
        assert_eq!(
            policy.check_simulator_frame(&frame),
            Err(Denial::NonSyntheticSource)
        );
        frame.state.actor.as_mut().unwrap().health.origin = "simulator".into();
        frame.state.actor.as_mut().unwrap().health.sensitivity = "local_personal".into();
        assert_eq!(
            policy.check_simulator_frame(&frame),
            Err(Denial::NonSyntheticSource)
        );
    }

    #[test]
    fn revocation_closes_registered_test_socket_and_cancels_work() {
        // Test-only transport: shipped authorize() always rejects every external transport.
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let mut client = TcpStream::connect(listener.local_addr().unwrap()).unwrap();
        let (mut server, _) = listener.accept().unwrap();
        server
            .set_read_timeout(Some(Duration::from_secs(1)))
            .unwrap();
        client.write_all(b"ok").unwrap();
        let mut bytes = [0; 2];
        server.read_exact(&mut bytes).unwrap();
        let policy = Policy::default();
        let consent = policy
            .record_consent(Capability::PeerSession, Duration::from_secs(1))
            .unwrap();
        let cancelled = Arc::new(AtomicBool::new(false));
        let flag = cancelled.clone();
        let close = client.try_clone().unwrap();
        consent
            .grant
            .state
            .lock()
            .unwrap()
            .resources
            .push(Box::new(move || {
                flag.store(true, Ordering::SeqCst);
                close.shutdown(Shutdown::Both).unwrap();
            }));
        policy.revoke(&consent).unwrap();
        assert!(cancelled.load(Ordering::SeqCst));
        assert_eq!(server.read(&mut bytes).unwrap(), 0);
        assert!(client.write_all(b"denied").is_err());
        policy
            .check_simulator_frame(&sc_mfd_domain::frame("flight", 0).unwrap())
            .unwrap();
    }
    #[test]
    fn expiry_callbacks_can_reenter_policy_without_deadlock() {
        let policy = Policy::default();
        let consent = policy
            .record_consent(Capability::Microphone, Duration::from_millis(30))
            .unwrap();
        let reentrant = policy.clone();
        let (done, received) = std::sync::mpsc::channel();
        consent
            .grant
            .state
            .lock()
            .unwrap()
            .resources
            .push(Box::new(move || {
                let _ = reentrant.snapshot();
                let next = reentrant
                    .record_consent(Capability::Updates, Duration::from_secs(1))
                    .unwrap();
                reentrant.revoke(&next).unwrap();
                done.send(()).unwrap();
            }));
        received
            .recv_timeout(Duration::from_secs(2))
            .expect("expiry callback deadlocked");
    }

    #[test]
    fn failing_cleanup_does_not_skip_later_resources_and_churn_is_bounded() {
        let policy = Policy::default();
        for _ in 0..1000 {
            let consent = policy
                .record_consent(Capability::PeerSession, MAX_TTL)
                .unwrap();
            policy.revoke(&consent).unwrap();
        }
        // One shared scheduler is created only by Policy::default, never record_consent.
        assert_eq!(Arc::strong_count(&policy.0.wake), 2);
        assert!(policy.0.inner.lock().unwrap().grants.len() <= 1);
        let consent = policy
            .record_consent(Capability::PeerSession, MAX_TTL)
            .unwrap();
        let cancelled = Arc::new(AtomicBool::new(false));
        let flag = cancelled.clone();
        consent.grant.state.lock().unwrap().resources.extend([
            Box::new(|| -> () {
                panic!("synthetic cleanup failure");
            }) as Close,
            Box::new(move || {
                flag.store(true, Ordering::SeqCst);
            }),
        ]);
        policy.revoke(&consent).unwrap();
        assert!(cancelled.load(Ordering::SeqCst));
        policy.revoke(&consent).unwrap(); // idempotent; callbacks were consumed once
        let wake = Arc::downgrade(&policy.0.wake);
        drop(policy);
        for _ in 0..100 {
            if wake.upgrade().is_none() {
                return;
            }
            std::thread::sleep(Duration::from_millis(5));
        }
        panic!("scheduler retained a dropped policy");
    }
}
