import { useRef, useState, type FormEvent } from "react";
import type {
  ContactsRequest,
  ContactsSnapshot,
} from "../../contracts/src/index";
import {
  contactsError,
  loadContacts,
  mutateContacts,
  nativeContacts,
  ContactsError,
} from "./contacts-transport";

type Contact = ContactsSnapshot["contacts"][number];
type Fields = Omit<Contact, "id">;
type Standing = Fields["standing"];
const labels: Record<Standing, string> = {
  friendly: "Friendly",
  neutral: "Neutral",
  hostile: "Hostile",
};
const symbols: Record<Standing, string> = {
  friendly: "+",
  neutral: "=",
  hostile: "!",
};
const empty = (): Fields => ({
  handle: "",
  displayName: "",
  standing: "neutral",
  notes: "",
});
function fields(contact: Contact): Fields {
  const { id: _id, ...value } = contact;
  return value;
}
function same(a: Fields, b: Fields) {
  return (
    a.handle === b.handle &&
    a.displayName === b.displayName &&
    a.standing === b.standing &&
    a.notes === b.notes
  );
}
function StandingBadge({ standing }: { standing: Standing }) {
  return (
    <span className={`contact-standing ${standing}`}>
      <span aria-hidden="true">{symbols[standing]}</span> {labels[standing]}
    </span>
  );
}

export function ContactsPanel() {
  const [snapshot, setSnapshot] = useState<ContactsSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [error, setError] = useState<ContactsError | null>(null);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Standing | "all">("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState<Fields>(empty);
  const [baseline, setBaseline] = useState<Fields>(empty);
  const [pendingSelection, setPendingSelection] = useState<
    string | "new" | null
  >(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [requiresReload, setRequiresReload] = useState(false);
  const dirty = editorOpen && !same(draft, baseline);
  const contacts = snapshot?.contacts ?? [];
  const normalized = query.trim().toLocaleLowerCase("en-US");
  const matching = contacts.filter(
    (contact) =>
      (filter === "all" || contact.standing === filter) &&
      [contact.handle, contact.displayName, contact.notes].some((value) =>
        value.toLocaleLowerCase("en-US").includes(normalized),
      ),
  );
  const exact = normalized
    ? contacts.filter(
        (contact) => contact.handle.toLocaleLowerCase("en-US") === normalized,
      )
    : [];
  const duplicates = contacts.filter(
    (contact) =>
      contact.id !== selected &&
      contact.handle.toLocaleLowerCase("en-US") ===
        draft.handle.trim().toLocaleLowerCase("en-US"),
  );
  const selectedMissing =
    selected !== null &&
    snapshot !== null &&
    !contacts.some((contact) => contact.id === selected);

  async function reload() {
    if (busyRef.current || pendingSelection !== null) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      setSnapshot(await loadContacts());
      setRequiresReload(false);
      setNotice(
        editorOpen
          ? "Current list reloaded. Your draft is unchanged; review before saving again."
          : "Local contacts loaded.",
      );
    } catch (failure) {
      setError(contactsError(failure));
      setRequiresReload(true);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  function choose(id: string | "new") {
    if (busyRef.current) return;
    const contact = contacts.find((item) => item.id === id);
    const value = contact ? fields(contact) : empty();
    setSelected(contact?.id ?? null);
    setDraft(value);
    setBaseline(value);
    setEditorOpen(true);
    setConfirmDelete(false);
    setPendingSelection(null);
    setNotice("");
  }
  function requestSelection(id: string | "new") {
    if (busyRef.current || pendingSelection !== null) return;
    if (dirty) setPendingSelection(id);
    else choose(id);
  }
  async function mutate(mutation: ContactsRequest["mutation"]) {
    if (
      !snapshot ||
      busyRef.current ||
      requiresReload ||
      pendingSelection !== null
    )
      return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    setNotice("");
    try {
      const next = await mutateContacts({
        protocolVersion: 1,
        expectedRevision: snapshot.revision,
        mutation,
      });
      if (next.revision !== snapshot.revision + 1)
        throw new ContactsError("contacts_store_changed");
      const previousIds = new Set(snapshot.contacts.map((item) => item.id));
      const added = next.contacts.filter((item) => !previousIds.has(item.id));
      const saved =
        mutation.kind === "create"
          ? added[0]
          : mutation.kind === "update"
            ? next.contacts.find((item) => item.id === mutation.id)
            : null;
      if (
        mutation.kind === "create" &&
        (added.length !== 1 ||
          next.contacts.length !== snapshot.contacts.length + 1 ||
          !saved ||
          !same(fields(saved), mutation))
      )
        throw new ContactsError("contacts_store_changed");
      if (
        mutation.kind === "update" &&
        (added.length !== 0 ||
          next.contacts.length !== snapshot.contacts.length ||
          !saved ||
          !same(fields(saved), mutation))
      )
        throw new ContactsError("contacts_store_changed");
      if (
        mutation.kind === "delete" &&
        (added.length !== 0 ||
          next.contacts.length !== snapshot.contacts.length - 1 ||
          next.contacts.some((item) => item.id === mutation.id))
      )
        throw new ContactsError("contacts_store_changed");
      setSnapshot(next);
      setConfirmDelete(false);
      if (mutation.kind === "delete") {
        setEditorOpen(false);
        setSelected(null);
        setDraft(empty());
        setBaseline(empty());
        setNotice("Contact deleted from this PC.");
      } else {
        // Only the host assigns IDs; an ambiguous reply never selects a guessed identity.
        if (!saved) throw new ContactsError("contacts_store_changed");
        const value = fields(saved);
        setSelected(saved.id);
        setDraft(value);
        setBaseline(value);
        setNotice("Personal standing saved on this PC.");
      }
    } catch (failure) {
      const issue = contactsError(failure);
      setError(issue);
      if (
        [
          "contacts_conflict",
          "contacts_not_found",
          "contacts_store_changed",
          "contacts_corrupt",
          "contacts_version",
        ].includes(issue.code)
      )
        setRequiresReload(true);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  function save(event: FormEvent) {
    event.preventDefault();
    const value = {
      ...draft,
      handle: draft.handle.trim(),
      displayName: draft.displayName.trim(),
    };
    void mutate(
      selected === null
        ? { kind: "create", ...value }
        : { kind: "update", id: selected, ...value },
    );
  }
  const valid = draft.handle.trim().length > 0;
  return (
    <details
      className="contacts-panel"
      onToggle={(event) => {
        if (
          event.currentTarget.open &&
          nativeContacts &&
          !snapshot &&
          !busyRef.current
        )
          void reload();
      }}
    >
      <summary>Private contacts and standings</summary>
      <div className="contacts-heading">
        <div>
          <p className="eyebrow">PERSONAL CONTACT REGISTER</p>
          <h2>Your assessment. Your PC.</h2>
        </div>
        <span className="contacts-private">LOCAL • PRIVATE</span>
      </div>
      <p>
        Manually entered, unverified player handles. Ratings belong to you; they
        are not RSI identities, community reputation or in-game faction
        standings. Nothing here is sent to the subject or other players.
      </p>
      <p className="contacts-legend">
        <span>
          <b>Unlisted</b> — no saved personal standing.
        </span>{" "}
        <span>
          <StandingBadge standing="neutral" /> — an explicitly saved neutral
          contact.
        </span>
      </p>
      {!nativeContacts ? (
        <p className="muted">
          Contacts are available only in the desktop application's local
          controller. This browser preview does not read or store contacts.
        </p>
      ) : (
        <>
          <div className="contacts-actions">
            <button
              onClick={() => void reload()}
              disabled={busy || pendingSelection !== null}
            >
              {snapshot ? "Reload contact list" : "Retry local contacts"}
            </button>
            <button
              onClick={() => requestSelection("new")}
              disabled={busy || pendingSelection !== null || !snapshot}
            >
              Add contact
            </button>
            <span className="muted" aria-live="polite">
              {busy
                ? "Working locally…"
                : snapshot
                  ? `${contacts.length} / 500 contacts`
                  : "Local store unavailable"}
            </span>
          </div>
          {error && (
            <p role="alert" className="error">
              {error.message}
            </p>
          )}
          {notice && (
            <p role="status" className="contacts-notice">
              {notice}
            </p>
          )}
          {pendingSelection !== null && (
            <section
              role="alertdialog"
              aria-label="Discard unsaved contact draft"
              className="contacts-confirm"
            >
              <p>
                You have an unsaved draft. Discard it before changing the
                selection?
              </p>
              <div className="contacts-actions">
                <button
                  disabled={busy}
                  onClick={() => choose(pendingSelection)}
                >
                  Discard draft and continue
                </button>
                <button
                  disabled={busy}
                  onClick={() => setPendingSelection(null)}
                >
                  Keep editing
                </button>
              </div>
            </section>
          )}
          {snapshot && (
            <div className="contacts-workspace">
              <section
                className="contacts-register"
                aria-label="Saved personal contacts"
              >
                <div className="contacts-filters">
                  <label htmlFor="contacts-search">
                    Search or check handle
                    <input
                      id="contacts-search"
                      type="search"
                      value={query}
                      maxLength={100}
                      spellCheck={false}
                      autoComplete="off"
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Handle, display name or notes"
                    />
                  </label>
                  <label htmlFor="contacts-filter">
                    Standing filter
                    <select
                      id="contacts-filter"
                      value={filter}
                      onChange={(e) =>
                        setFilter(e.target.value as Standing | "all")
                      }
                    >
                      <option value="all">All standings</option>
                      <option value="friendly">Friendly</option>
                      <option value="neutral">Neutral</option>
                      <option value="hostile">Hostile</option>
                    </select>
                  </label>
                </div>
                {normalized && (
                  <div className="contacts-lookup" aria-live="polite">
                    <b>Exact handle check</b>
                    {exact.length === 0 ? (
                      <p>
                        Unlisted — no personal standing saved for this exact
                        handle.
                      </p>
                    ) : (
                      <ul>
                        {exact.map((contact) => (
                          <li key={contact.id}>
                            Local ID {contact.id}:{" "}
                            <StandingBadge standing={contact.standing} />
                          </li>
                        ))}
                      </ul>
                    )}
                    <span className="muted">
                      Manual text match across all contacts, independent of the
                      filter. A matching handle does not verify a player.
                    </span>
                  </div>
                )}
                <p className="muted">
                  Showing {matching.length} of {contacts.length}. Duplicate
                  handles stay separate.
                </p>
                <ul className="contacts-list" aria-label="Contact results">
                  {matching.map((contact) => (
                    <li key={contact.id}>
                      <button
                        className="contact-row"
                        disabled={busy || pendingSelection !== null}
                        aria-pressed={selected === contact.id}
                        onClick={() => requestSelection(contact.id)}
                      >
                        <span className="contact-identity">
                          <b>{contact.handle}</b>
                          {contact.displayName && (
                            <span>{contact.displayName}</span>
                          )}
                          <small>Local ID {contact.id} · unverified</small>
                        </span>
                        <StandingBadge standing={contact.standing} />
                      </button>
                    </li>
                  ))}
                </ul>
                {matching.length === 0 && (
                  <p className="muted">
                    No contacts match this search and filter.
                  </p>
                )}
              </section>
              <section className="contacts-editor" aria-label="Contact editor">
                {!editorOpen ? (
                  <div className="contacts-empty">
                    <h3>Build your personal register</h3>
                    <p>
                      Add a contact or select one to edit its private standing
                      and notes.
                    </p>
                    <p className="muted">
                      No roster collection, automatic matching or sharing.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={save} autoComplete="off">
                    <h3>
                      {selected === null
                        ? "New private contact"
                        : `Edit local contact ${selected}`}
                    </h3>
                    <p className="muted">
                      A renamed handle keeps this local ID. Another contact with
                      the same handle remains independent.
                    </p>
                    <label htmlFor="contact-handle">
                      Player handle (unverified)
                      <input
                        id="contact-handle"
                        value={draft.handle}
                        maxLength={80}
                        required
                        spellCheck={false}
                        autoComplete="off"
                        onChange={(e) =>
                          setDraft({ ...draft, handle: e.target.value })
                        }
                        disabled={busy || pendingSelection !== null}
                      />
                    </label>
                    <label htmlFor="contact-display-name">
                      Display name (optional)
                      <input
                        id="contact-display-name"
                        value={draft.displayName}
                        maxLength={100}
                        spellCheck={false}
                        autoComplete="off"
                        onChange={(e) =>
                          setDraft({ ...draft, displayName: e.target.value })
                        }
                        disabled={busy || pendingSelection !== null}
                      />
                    </label>
                    <label htmlFor="contact-standing">
                      Personal standing
                      <select
                        id="contact-standing"
                        value={draft.standing}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            standing: e.target.value as Standing,
                          })
                        }
                        disabled={busy || pendingSelection !== null}
                      >
                        <option value="friendly">+ Friendly</option>
                        <option value="neutral">= Neutral</option>
                        <option value="hostile">! Hostile</option>
                      </select>
                    </label>
                    <label htmlFor="contact-notes">
                      Private notes (optional)
                      <textarea
                        id="contact-notes"
                        value={draft.notes}
                        maxLength={2000}
                        rows={5}
                        spellCheck={false}
                        autoComplete="off"
                        onChange={(e) =>
                          setDraft({ ...draft, notes: e.target.value })
                        }
                        disabled={busy || pendingSelection !== null}
                      />
                    </label>
                    <p className="muted">
                      {draft.notes.length} / 2000 · Saved locally in an
                      unencrypted personal database. Your Windows account and
                      backups can access it.
                    </p>
                    {duplicates.length > 0 && (
                      <p className="contacts-warning">
                        Duplicate handle: {duplicates.length} other contact
                        {duplicates.length === 1 ? "" : "s"} use this text.
                        Saving will not merge or transfer their standings.
                      </p>
                    )}
                    {selectedMissing && (
                      <p className="contacts-warning">
                        This local ID is no longer in the current list. Your
                        draft is still here. Save it as a new, independent
                        contact if intended.
                      </p>
                    )}
                    {requiresReload && (
                      <p className="contacts-warning">
                        Reload the contact list before saving again. Reloading
                        keeps this draft.
                      </p>
                    )}
                    <div className="contacts-actions">
                      <button
                        type="submit"
                        disabled={
                          busy ||
                          pendingSelection !== null ||
                          !valid ||
                          requiresReload ||
                          selectedMissing
                        }
                      >
                        {selected === null
                          ? "Save new contact"
                          : "Save changes"}
                      </button>
                      {selected !== null && !selectedMissing && (
                        <button
                          type="button"
                          className="contact-delete"
                          disabled={
                            busy || pendingSelection !== null || requiresReload
                          }
                          onClick={() => setConfirmDelete(true)}
                        >
                          Delete contact
                        </button>
                      )}
                      {selectedMissing && (
                        <button
                          type="button"
                          disabled={
                            busy ||
                            pendingSelection !== null ||
                            !valid ||
                            requiresReload
                          }
                          onClick={() =>
                            void mutate({
                              kind: "create",
                              ...draft,
                              handle: draft.handle.trim(),
                              displayName: draft.displayName.trim(),
                            })
                          }
                        >
                          Save as new contact
                        </button>
                      )}
                      <span className="muted">
                        {dirty ? "Unsaved draft" : "No unsaved changes"}
                      </span>
                    </div>
                    {confirmDelete && selected && (
                      <section
                        role="alertdialog"
                        aria-label="Delete this contact"
                        className="contacts-confirm"
                      >
                        <p>
                          Delete local contact {selected} ({draft.handle}) and
                          its private notes from the active list? This has no
                          undo.
                        </p>
                        <p className="muted">
                          This does not securely erase old database pages or
                          backups.
                        </p>
                        <div className="contacts-actions">
                          <button
                            type="button"
                            className="contact-delete"
                            disabled={
                              busy ||
                              pendingSelection !== null ||
                              requiresReload
                            }
                            onClick={() =>
                              void mutate({ kind: "delete", id: selected })
                            }
                          >
                            Confirm delete contact
                          </button>
                          <button
                            type="button"
                            disabled={busy || pendingSelection !== null}
                            onClick={() => setConfirmDelete(false)}
                          >
                            Keep contact
                          </button>
                        </div>
                      </section>
                    )}
                  </form>
                )}
              </section>
            </div>
          )}
          <details className="contacts-recovery">
            <summary>Local storage and recovery</summary>
            <p>
              Contacts and notes stay in the desktop application's local data
              folder, outside the portable ZIP. Deleting the application folder
              does not delete contacts. There is no sharing, export or
              diagnostic-content path in this preview.
            </p>
            <p>
              If the store is corrupt, newer than this app or unwritable, it is
              not automatically replaced. First retry after resolving
              permissions, free space or a competing application instance. For
              manual recovery, close every SC MFD instance and preserve the
              contacts database together with any journal/WAL/SHM sidecars
              before moving or restoring files. Follow the packaged testing
              guide for the exact path and procedure. Do not post these files in
              an issue.
            </p>
            <p>
              SQLite may recover an interrupted transaction after a crash. An
              invalid or unsupported store is never automatically repaired or
              reset. No backup, encryption or secure deletion is provided.
            </p>
          </details>
        </>
      )}
    </details>
  );
}
