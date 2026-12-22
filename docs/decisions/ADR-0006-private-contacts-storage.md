# ADR-0006: Private manual contact storage

Status: implemented finite #32 slice; Windows native runtime acceptance pending. Date: 22 December 2026.

Use original controller-only UI and a standalone Rust contacts crate with SQLite transactions. Store handles as manually entered unverified labels and ratings as the owner's private assessment. Separate AUTOINCREMENT local IDs prevent duplicate/renamed handles silently merging. Explicit Neutral differs from absence (Unlisted). Fixed main/local-origin IPC accepts bounded typed mutations with expected revision; no generic path/SQL or browser HTTP storage endpoint exists.

SQLite FULL rollback-journal transactions provide established update/recovery semantics across instances. Schema/application/version/rows are checked before modifying valid records. A bounded validated private-copy recovery step resolves the tension between read-only schema preflight and SQLite's need to write when a hot journal exists. SQLite itself recovers copies/originals; application code never parses/replays journals. Unknown versions remain untouched, including future-version hot-journal fixtures. Unsupported WAL/SHM and symlink/reparse locations are refused. Same-user filesystem replacement races are outside the trust boundary.

At most one async blocking-worker operation is pending per app instance; filesystem failures do not block overlay/tray startup. Recovery errors are redacted and drafts retained. Corrupt/unwritable stores offer Retry and documented close-all/preserve-file-and-sidecars manual recovery, rather than an unsafe automatic reset. Contacts do not enter layouts, diagnostics, peers, devices or network calls. No local-encryption/secure-deletion claim is made.

Costs: bundled SQLite/native build dependency, private temporary copies for interrupted-transaction recovery, possible private scratch leftovers after an OS/process crash, finite schema/version support and no general backup/import UI. Full backup/export stays with #24. Portable SQLite tests and mocked renderer tests do not substitute for Windows packaged process/privacy or device validation.
