//! Original finite shell experiment. No game input, window handles from callers or network paths.
use serde::{Deserialize, Serialize};

pub const LEASE_MS: u64 = 30_000;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Mode {
    Hidden,
    Passive,
    Pointer,
    Text,
    Fault,
}
#[derive(Clone, Copy, Debug, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Action {
    ShowPassive,
    Interact,
    EnterText,
    EndInteraction,
    HideAll,
    RestoreController,
    DragOverlay,
    Animate,
    Static,
    EnableShortcut,
    DisableShortcut,
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Request {
    pub action: Action,
}
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Shortcut {
    Off,
    Registered,
    Unavailable,
}
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Fault {
    NativeTransitionFailed,
    RecoveryUnavailable,
    ShortcutUnavailable,
    InvalidTransition,
}
#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Snapshot {
    pub protocol_version: u8,
    pub revision: u64,
    pub available: bool,
    pub mode: Mode,
    pub animation: bool,
    pub tray_available: bool,
    pub shortcut: Shortcut,
    pub lease_remaining_ms: u64,
    pub error: Option<Fault>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Effect {
    HideOverlay,
    IgnoreCursor(bool),
    Focusable(bool),
    PlaceOverlay,
    ShowOverlay,
    FocusOverlay,
    HideController,
    ShowController,
    RestoreController,
    DragOverlay,
    Shortcut(bool),
}
pub trait Driver {
    fn apply(&mut self, effect: Effect) -> Result<(), Fault>;
}

pub struct Shell {
    revision: u64,
    mode: Mode,
    animation: bool,
    tray: bool,
    shortcut: Shortcut,
    deadline: Option<u64>,
    error: Option<Fault>,
}
impl Shell {
    pub fn new(tray: bool) -> Self {
        Self {
            revision: 0,
            mode: Mode::Hidden,
            animation: false,
            tray,
            shortcut: Shortcut::Off,
            deadline: None,
            error: None,
        }
    }
    pub fn snapshot(&self, now_ms: u64) -> Snapshot {
        Snapshot {
            protocol_version: 1,
            revision: self.revision,
            available: true,
            mode: self.mode,
            animation: self.animation,
            tray_available: self.tray,
            shortcut: self.shortcut,
            lease_remaining_ms: self.deadline.map_or(0, |d| d.saturating_sub(now_ms)),
            error: self.error,
        }
    }
    pub fn expired(&self, now_ms: u64) -> bool {
        self.deadline.is_some_and(|deadline| now_ms >= deadline)
    }
    /// Only the controller can enter a mode or hide itself; overlay can exit/drag in active mode.
    pub fn permits(&self, window: &str, action: Action) -> bool {
        window == "main"
            || (window == "overlay"
                && matches!(self.mode, Mode::Pointer | Mode::Text)
                && matches!(action, Action::EndInteraction | Action::DragOverlay))
    }
    pub fn transition(&mut self, driver: &mut impl Driver, action: Action, now_ms: u64) {
        self.error = None;
        if matches!(action, Action::EnableShortcut | Action::DisableShortcut) {
            let enable = action == Action::EnableShortcut;
            match driver.apply(Effect::Shortcut(enable)) {
                Ok(()) => {
                    self.shortcut = if enable {
                        Shortcut::Registered
                    } else {
                        Shortcut::Off
                    }
                }
                Err(_) => {
                    // A failed unregister can leave the previously registered key active.
                    if enable {
                        self.shortcut = Shortcut::Unavailable;
                    }
                    self.error = Some(Fault::ShortcutUnavailable);
                }
            }
            return;
        }
        match action {
            Action::Animate => {
                self.animation = true;
                return;
            }
            Action::Static => {
                self.animation = false;
                return;
            }
            Action::DragOverlay => {
                if !matches!(self.mode, Mode::Pointer | Mode::Text) {
                    self.error = Some(Fault::InvalidTransition);
                } else if driver.apply(Effect::DragOverlay).is_err() {
                    self.fail(driver);
                }
                return;
            }
            _ => {}
        }
        self.revision = self.revision.saturating_add(1);
        let mut effects = vec![
            Effect::HideOverlay,
            Effect::IgnoreCursor(true),
            Effect::Focusable(false),
        ];
        let mode = match action {
            Action::ShowPassive | Action::Interact | Action::EnterText => {
                effects.push(Effect::PlaceOverlay);
                if action != Action::ShowPassive {
                    effects.push(Effect::IgnoreCursor(false));
                }
                if action == Action::EnterText {
                    effects.push(Effect::Focusable(true));
                }
                effects.push(Effect::ShowOverlay);
                if action == Action::EnterText {
                    effects.push(Effect::FocusOverlay);
                }
                match action {
                    Action::Interact => Mode::Pointer,
                    Action::EnterText => Mode::Text,
                    _ => Mode::Passive,
                }
            }
            Action::HideAll if self.tray => {
                effects.push(Effect::HideController);
                Mode::Hidden
            }
            Action::HideAll => {
                effects.push(Effect::RestoreController);
                self.error = Some(Fault::RecoveryUnavailable);
                Mode::Hidden
            }
            Action::RestoreController => {
                effects.push(Effect::RestoreController);
                Mode::Hidden
            }
            _ => Mode::Hidden,
        };
        for effect in effects {
            if driver.apply(effect).is_err() {
                self.fail(driver);
                return;
            }
        }
        self.mode = mode;
        self.deadline =
            matches!(mode, Mode::Pointer | Mode::Text).then_some(now_ms.saturating_add(LEASE_MS));
    }
    fn fail(&mut self, driver: &mut impl Driver) {
        self.revision = self.revision.saturating_add(1);
        self.deadline = None;
        self.animation = false;
        self.error = Some(Fault::NativeTransitionFailed);
        // Attempt every independent safe effect, even when the first native call failed.
        let hidden = driver.apply(Effect::HideOverlay).is_ok();
        let _ = driver.apply(Effect::IgnoreCursor(true));
        let _ = driver.apply(Effect::Focusable(false));
        let _ = driver.apply(Effect::ShowController);
        self.mode = if hidden { Mode::Hidden } else { Mode::Fault };
    }
    pub fn native_fault(&mut self, driver: &mut impl Driver) {
        self.fail(driver);
    }
}

/// Physical-pixel geometry; never mix monitor logical coordinates with window physical positions.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Rect {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}
pub fn fit(work: Rect, desired: (u32, u32), offset: u32) -> Rect {
    let width = desired.0.min(work.width).max(1);
    let height = desired.1.min(work.height).max(1);
    let margin_x = offset.min(work.width.saturating_sub(width));
    let margin_y = offset.min(work.height.saturating_sub(height));
    Rect {
        x: (i64::from(work.x) + i64::from(margin_x)).clamp(i64::from(i32::MIN), i64::from(i32::MAX))
            as i32,
        y: (i64::from(work.y) + i64::from(margin_y)).clamp(i64::from(i32::MIN), i64::from(i32::MAX))
            as i32,
        width,
        height,
    }
}
pub fn contained(window: Rect, monitors: &[Rect]) -> bool {
    monitors.iter().any(|m| {
        i64::from(window.x) >= i64::from(m.x)
            && i64::from(window.y) >= i64::from(m.y)
            && i64::from(window.x) + i64::from(window.width) <= i64::from(m.x) + i64::from(m.width)
            && i64::from(window.y) + i64::from(window.height)
                <= i64::from(m.y) + i64::from(m.height)
    })
}
pub fn command_is_current(age_ms: u128, queued_epoch: u64, current_epoch: u64) -> bool {
    age_ms <= 2000 && queued_epoch == current_epoch
}
pub fn fit_client(work: Rect, desired_client: (u32, u32), frame: (u32, u32)) -> (Rect, (u32, u32)) {
    let outer = fit(
        work,
        (
            desired_client.0.saturating_add(frame.0),
            desired_client.1.saturating_add(frame.1),
        ),
        24,
    );
    let inner = (
        outer.width.saturating_sub(frame.0).max(1),
        outer.height.saturating_sub(frame.1).max(1),
    );
    (outer, inner)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[derive(Default)]
    struct Fake {
        effects: Vec<Effect>,
        fail_at: Option<usize>,
        fail_hide: bool,
    }
    impl Driver for Fake {
        fn apply(&mut self, effect: Effect) -> Result<(), Fault> {
            self.effects.push(effect);
            if self.fail_at == Some(self.effects.len())
                || (self.fail_hide && effect == Effect::HideOverlay)
            {
                Err(Fault::NativeTransitionFailed)
            } else {
                Ok(())
            }
        }
    }
    #[test]
    fn passive_and_pointer_never_request_keyboard_focus_and_leases_are_bounded() {
        let mut shell = Shell::new(true);
        let mut driver = Fake::default();
        for action in [Action::ShowPassive, Action::Interact] {
            driver.effects.clear();
            shell.transition(&mut driver, action, 100);
            assert!(!driver.effects.contains(&Effect::FocusOverlay));
            assert!(!driver.effects.contains(&Effect::Focusable(true)));
        }
        assert!(!shell.expired(30_099));
        assert!(shell.expired(30_100));
        shell.transition(&mut driver, Action::EndInteraction, 30_100);
        assert_eq!(shell.snapshot(30_100).mode, Mode::Hidden);
        shell.transition(&mut driver, Action::EnterText, 40_000);
        assert!(driver.effects.contains(&Effect::FocusOverlay));
        assert_eq!(shell.snapshot(40_000).lease_remaining_ms, LEASE_MS);
    }
    #[test]
    fn each_transition_effect_failure_attempts_all_cleanup_and_restores_controller() {
        for action in [
            Action::ShowPassive,
            Action::Interact,
            Action::EnterText,
            Action::HideAll,
            Action::RestoreController,
        ] {
            let mut success = Fake::default();
            Shell::new(true).transition(&mut success, action, 0);
            for index in 1..=success.effects.len() {
                let mut shell = Shell::new(true);
                let mut driver = Fake {
                    fail_at: Some(index),
                    ..Fake::default()
                };
                shell.transition(&mut driver, action, 0);
                assert_eq!(shell.snapshot(0).error, Some(Fault::NativeTransitionFailed));
                assert_eq!(shell.snapshot(0).mode, Mode::Hidden);
                assert_eq!(
                    &driver.effects[driver.effects.len() - 4..],
                    &[
                        Effect::HideOverlay,
                        Effect::IgnoreCursor(true),
                        Effect::Focusable(false),
                        Effect::ShowController
                    ]
                );
                assert!(
                    !driver.effects[driver.effects.len() - 4..].contains(&Effect::FocusOverlay)
                );
                assert!(
                    !driver.effects[driver.effects.len() - 4..]
                        .contains(&Effect::RestoreController)
                );
            }
        }
        let mut shell = Shell::new(true);
        shell.transition(
            &mut Fake {
                fail_hide: true,
                ..Fake::default()
            },
            Action::ShowPassive,
            0,
        );
        assert_eq!(shell.snapshot(0).mode, Mode::Fault);
    }
    #[test]
    fn no_tray_never_hides_controller_and_overlay_cannot_activate_itself() {
        let mut shell = Shell::new(false);
        let mut driver = Fake::default();
        shell.transition(&mut driver, Action::HideAll, 0);
        assert!(!driver.effects.contains(&Effect::HideController));
        assert!(driver.effects.contains(&Effect::RestoreController));
        assert_eq!(shell.snapshot(0).error, Some(Fault::RecoveryUnavailable));
        assert!(!shell.permits("overlay", Action::EnterText));
        assert!(!shell.permits("other", Action::ShowPassive));
        shell.transition(&mut driver, Action::Interact, 0);
        assert!(shell.permits("overlay", Action::EndInteraction));
        assert!(!shell.permits("overlay", Action::ShowPassive));
        assert!(
            serde_json::from_str::<Request>(
                r#"{"action":"show_passive","url":"https://invalid.test"}"#
            )
            .is_err()
        );
        assert!(serde_json::from_str::<Request>(r#"{"action":"inject_key"}"#).is_err());
    }
    #[test]
    fn geometry_uses_physical_negative_coordinates_and_fits_small_displays() {
        let left = Rect {
            x: -2560,
            y: -200,
            width: 2560,
            height: 1440,
        };
        let right = Rect {
            x: 0,
            y: 0,
            width: 1920,
            height: 1080,
        };
        let panel = fit(left, (690, 405), 24); // 460x270 at 150 percent.
        assert_eq!((panel.x, panel.y), (-2536, -176));
        assert!(contained(panel, &[left, right]));
        assert!(!contained(panel, &[right]));
        let small = Rect {
            x: 0,
            y: 0,
            width: 320,
            height: 200,
        };
        assert_eq!(fit(small, (690, 405), 24), small);
        assert!(!contained(
            Rect {
                x: 1800,
                y: 900,
                width: 600,
                height: 400
            },
            &[right]
        ));
        let (outer, inner) = fit_client(small, (1100, 820), (16, 39));
        assert_eq!(outer, small);
        assert_eq!(inner, (304, 161));
        assert!(inner.0 < 390 && inner.1 < 600); // Recovery must relax the normal minimum.
    }
    #[test]
    fn stale_or_pre_emergency_commands_cannot_activate_later() {
        assert!(command_is_current(2000, 4, 4));
        assert!(!command_is_current(2001, 4, 4));
        assert!(!command_is_current(1, 4, 5));
        let mut shell = Shell::new(true);
        let mut driver = Fake::default();
        shell.transition(&mut driver, Action::Interact, 0);
        // A busy queue must test expiry on each iteration, not wait for a receive timeout.
        for now in [1, 10_000, 20_000, 30_001] {
            if shell.expired(now) {
                shell.transition(&mut driver, Action::EndInteraction, now);
            }
            shell.transition(&mut driver, Action::Static, now);
        }
        assert_eq!(shell.snapshot(30_001).mode, Mode::Hidden);
    }
    #[test]
    fn shortcut_collision_and_failed_unregister_keep_truthful_status() {
        let mut shell = Shell::new(true);
        shell.transition(
            &mut Fake {
                fail_at: Some(1),
                ..Fake::default()
            },
            Action::EnableShortcut,
            0,
        );
        assert_eq!(shell.snapshot(0).shortcut, Shortcut::Unavailable);
        shell.transition(&mut Fake::default(), Action::EnableShortcut, 1);
        assert_eq!(shell.snapshot(1).shortcut, Shortcut::Registered);
        shell.transition(
            &mut Fake {
                fail_at: Some(1),
                ..Fake::default()
            },
            Action::DisableShortcut,
            2,
        );
        assert_eq!(shell.snapshot(2).shortcut, Shortcut::Registered);
        assert_eq!(shell.snapshot(2).error, Some(Fault::ShortcutUnavailable));
        shell.transition(&mut Fake::default(), Action::DisableShortcut, 3);
        assert_eq!(shell.snapshot(3).shortcut, Shortcut::Off);
    }
}
