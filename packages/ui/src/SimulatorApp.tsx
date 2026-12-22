import { useEffect, useRef, useState } from "react";
import type { SimState, PolicySnapshot } from "../../contracts/src/index";
import { getFrame, getPolicySnapshot } from "./transport";
import { ShellPanel } from "./ShellPanel";
import { ContactsPanel } from "./ContactsPanel";

const scenarios = [
  "menu",
  "on-foot",
  "eva",
  "flight",
  "mining",
  "quantum",
  "death",
  "stale",
  "reconnect",
];
type Numeric = {
  value: number | null;
  unit: string | null;
  quality: string;
  reason?: string;
};
function Instrument({ label, reading }: { label: string; reading?: Numeric }) {
  return (
    <article className="instrument">
      <h2>{label}</h2>
      <p className="value">
        {reading?.value == null
          ? "—"
          : new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(
              reading.value,
            )}{" "}
        <small>{reading?.unit ?? ""}</small>
      </p>
      <span className={`quality ${reading?.quality ?? "unavailable"}`}>
        {reading?.quality ?? "unavailable"}
      </span>
      {reading?.reason && (
        <p className="reason">{reading.reason.replaceAll("_", " ")}</p>
      )}
    </article>
  );
}
function stateLabel(value: boolean | null | undefined) {
  return value == null ? "UNKNOWN" : value ? "ON" : "OFF";
}

export function SimulatorApp() {
  const [scenario, setScenario] = useState("flight");
  const [index, setIndex] = useState(0);
  const [frameCount, setFrameCount] = useState(1);
  const [state, setState] = useState<SimState | null>(null);
  const [error, setError] = useState("");
  const [policy, setPolicy] = useState<PolicySnapshot | null>(null);
  const [policyError, setPolicyError] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    getPolicySnapshot(abort.signal)
      .then(setPolicy)
      .catch(() => {
        if (!abort.signal.aborted) setPolicyError(true);
      });
    return () => abort.abort();
  }, []);
  const request = useRef(0);
  useEffect(() => {
    const id = ++request.current;
    const abort = new AbortController();
    setState(null);
    setError("");
    getFrame(scenario, index, abort.signal)
      .then((frame) => {
        if (id !== request.current) return;
        setState(frame.state);
        setFrameCount(frame.frameCount);
      })
      .catch((e: unknown) => {
        if (id === request.current && !abort.signal.aborted)
          setError(
            e instanceof Error ? e.message : "Simulator connection failed",
          );
      });
    return () => abort.abort();
  }, [scenario, index]);
  return (
    <main>
      <header>
        <div>
          <p className="eyebrow">SC MFD / TRAINING SYSTEM</p>
          <h1>Cockpit simulator</h1>
        </div>
        <div className="badges">
          <strong>SIM • SYNTHETIC DATA</strong>
          <span>LOCAL ONLY</span>
        </div>
      </header>
      <section className="scenario" aria-label="Simulator scenario controls">
        <label htmlFor="scenario">Scenario</label>
        <select
          id="scenario"
          value={scenario}
          onChange={(e) => {
            setScenario(e.target.value);
            setIndex(0);
            setFrameCount(1);
          }}
        >
          {scenarios.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          disabled={!state || frameCount < 2}
          onClick={() => setIndex((i) => (i + 1) % frameCount)}
        >
          Next frame
        </button>
        <span>
          Frame {index + 1} / {frameCount}
        </span>
      </section>
      {error && (
        <p role="alert" className="error">
          {error}. Start the local simulator host or retry by choosing a
          scenario.
        </p>
      )}
      <section aria-live="polite" className="status">
        <span>
          Link: <b>{error ? "offline" : (state?.connection ?? "loading")}</b>
        </span>
        <span>
          Activity: <b>{state?.game ?? "—"}</b>
        </span>
        <span>
          Session: <b>{state?.sessionId ?? "—"}</b>
        </span>
        <span>
          Sequence: <b>{state?.revision ?? "—"}</b>
        </span>
      </section>
      <section className="instruments" aria-label="Synthetic instrument values">
        <Instrument label="Velocity" reading={state?.vehicle?.speed} />
        <Instrument label="Altitude" reading={state?.vehicle?.altitude} />
        <Instrument label="Fuel" reading={state?.vehicle?.fuel} />
        <Instrument label="Shields" reading={state?.vehicle?.shield} />
        <Instrument label="Health" reading={state?.actor?.health} />
        <Instrument label="Oxygen" reading={state?.actor?.oxygen} />
      </section>
      <section className="lower">
        <article>
          <h2>Training objective</h2>
          <p>{state?.contract.value ?? "No synthetic contract"}</p>
          <p className="muted">
            Source: simulator fixture / no live game connection
          </p>
        </article>
        <article>
          <h2>System indicators</h2>
          <dl>
            <div>
              <dt>Gear</dt>
              <dd>{stateLabel(state?.vehicle?.gearDeployed.value)}</dd>
            </div>
            <div>
              <dt>Actor alive</dt>
              <dd>{stateLabel(state?.actor?.alive.value)}</dd>
            </div>
          </dl>
          <button
            disabled
            title="This simulator contains no gameplay dispatcher"
          >
            Game controls unavailable in simulator
          </button>
        </article>
      </section>
      <details className="network-panel">
        <summary>Connections and privacy</summary>
        {policyError && (
          <p>
            Connection information is unavailable. No service can be enabled
            from this view.
          </p>
        )}
        {policy && (
          <>
            <p>
              This simulator uses only this PC. External services are
              unavailable in this build.
            </p>
            <p>
              Active external connections:{" "}
              <strong>{policy.activeExternalConnections}</strong>
            </p>
            <ul>
              {policy.capabilities.map((entry) => (
                <li key={entry.capability}>
                  {entry.capability.replaceAll("_", " ")}:{" "}
                  {entry.consented ? "consent recorded" : "off"} ·{" "}
                  {entry.available ? "available" : "unavailable"}
                </li>
              ))}
            </ul>
            <p className="muted">
              No permission changes can be made here. Status at page load;
              reload to refresh. This is application policy, not a device-wide
              network audit.
            </p>
            {policy.recentEvents.length > 0 && (
              <ul aria-label="Recent policy decisions">
                {policy.recentEvents.slice(-5).map((event) => (
                  <li key={event.sequence}>
                    Request {event.sequence}:{" "}
                    {event.result.replaceAll("_", " ")}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </details>
      <ContactsPanel />
      <ShellPanel />
      <footer>
        Original synthetic fixtures • No telemetry, account, microphone, peer or
        game-action access • Interface prototype
      </footer>
    </main>
  );
}
