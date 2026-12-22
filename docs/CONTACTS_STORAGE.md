# Private contacts and standings

Alpha.2 introduces a manual controller-only organizer with Friendly, Neutral and Hostile ratings, bounded private notes, search and filters. Unlisted means there is no exact manually entered handle; it differs from explicitly Neutral. Handles are unverified labels. Duplicate handles remain separate app-local IDs; editing a label never merges records. There is no RSI lookup, player collection, in-game annotation or community reputation.

## Storage and boundaries

Native code chooses `contacts-v1.sqlite3` inside Tauri's non-roaming `app_local_data_dir` for `com.wembassy.sc-mfd.simulator` (normally `%LOCALAPPDATA%/com.wembassy.sc-mfd.simulator` on Windows; confirm the identifier in tauri.conf.json). No renderer request accepts a path or SQL. Only the bundled main controller at an approved local URL can call the two fixed contacts commands; the check precedes disk access. Browser HTTP, overlay, device, peer, diagnostics and layout DTOs contain no contacts. Private values are `local_personal`, including manually authored notes. No account, network transport, upload, export or generic filesystem permission was added. This is source/design evidence; full packaged-process privacy tracing remains NOT RUN.

The lazy native service allows one pending blocking-worker operation, leaving focus/tray work independent of disk. SQLite uses parameterized SQL, transactional expected-revision updates, FULL synchronous rollback journaling and AUTOINCREMENT IDs. IDs are stable within this store and never reused after normal deletion; they are neither verified player identities nor authentication tokens. Bounds: 500 contacts, 80 Unicode characters per handle, 100 per display name, 2000 per note, 16 MiB database and 32 MiB recovery journal. Controls are rejected except newline/CR/tab in notes. Store schema/application/version/rows and SQLite quick_check are validated; unknown objects/triggers or newer versions are refused. Extension loading is not enabled.

A valid hot rollback journal after an interrupted transaction needs SQLite recovery. The app first makes bounded copies of the database and journal in a private temporary directory beside the database. SQLite recovers the copy; only after its exact known schema/version/rows validate may SQLite recover the original. No application code parses/replays journal records or replaces the database with its copy. Concurrent writer/copy inconsistency fails safely and offers Retry. Unsupported WAL/SHM sidecars are refused. Temporary copies normally disappear when the operation finishes; an OS/process crash may leave private `.contacts-recovery-*` folders. Deletion is logical removal, not forensic secure erasure.

## Errors and recovery

A contacts failure does not prevent the simulator/overlay starting. Errors contain static codes, not notes, SQL, filesystem paths or OS exception text. Retry reloads committed records; it does not silently save or discard the editor draft. Version conflicts require reviewing the fresh saved record before intentionally saving again.

For a corrupt, unsupported or unwritable store, close every SC MFD instance first. Preserve a copy of the database and **all matching sidecars** (`-journal`, `-wal`, `-shm`) together before any manual troubleshooting. Do not remove a journal by itself: it can contain the last committed data needed for recovery. Correct filesystem permissions/free space, then reopen and Retry. Do not upload these private files to GitHub.

If you intentionally want an empty list, with all instances closed move the entire preserved database/sidecar set out of the application directory and restart. This is an explicit manual choice, not an in-app repair/reset or supported backup/import feature. Keep the original set for restoration; restore the complete set only with all instances closed. Private recovery scratch folders can also be preserved or removed manually after all instances close. Full backup/export/import remains issue #24. Removing the executable folder does not remove contacts. OS backups/sync and local administrator access are outside this app's transport controls.

## Verification scope

Portable Rust tests exercise real SQLite files, CRUD/reopen, duplicate/rename/ID nonreuse, schema/version/corrupt/IO/count bounds, revision/lock conflicts, redaction and abrupt-process crash recovery. Browser tests use synthetic mocked native IPC; they are renderer evidence rather than actual Windows integration. Native compilation/ZIP and Windows runtime results must be reported separately.
