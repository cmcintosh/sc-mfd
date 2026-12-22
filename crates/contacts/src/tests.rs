use super::*;
use std::sync::atomic::{AtomicU64, Ordering};

struct Fixture {
    root: PathBuf,
    store: Store,
}
impl Fixture {
    fn new() -> Self {
        static NEXT: AtomicU64 = AtomicU64::new(0);
        let root = std::env::temp_dir().join(format!(
            "sc-mfd-contacts-test-{}-{}",
            std::process::id(),
            NEXT.fetch_add(1, Ordering::Relaxed)
        ));
        fs::create_dir(&root).unwrap();
        let store = Store::at(root.join("contacts-v1.sqlite3"));
        Self { root, store }
    }
    fn raw(&self) -> Connection {
        Connection::open(&self.store.path).unwrap()
    }
}
impl Drop for Fixture {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.root);
    }
}
fn create(revision: u64, handle: &str) -> Request {
    Request {
        protocol_version: 1,
        expected_revision: revision,
        mutation: Mutation::Create {
            handle: handle.into(),
            display_name: "Synthetic pilot".into(),
            standing: Standing::Neutral,
            notes: "Private synthetic note".into(),
        },
    }
}

#[test]
fn durable_crud_duplicate_and_renamed_handles_keep_separate_ids() {
    let f = Fixture::new();
    assert_eq!(f.store.snapshot().unwrap().revision, 0);
    let first = f.store.mutate(&create(0, "Synthetic-A")).unwrap();
    let second = f.store.mutate(&create(1, "Synthetic-A")).unwrap();
    assert_ne!(first.contacts[0].id, second.contacts[1].id);
    assert_eq!(second.contacts[0].standing, Standing::Neutral);
    let request = Request {
        protocol_version: 1,
        expected_revision: 2,
        mutation: Mutation::Update {
            id: second.contacts[1].id.clone(),
            handle: "Renamed-B".into(),
            display_name: "<script>synthetic</script>".into(),
            standing: Standing::Hostile,
            notes: "line 1\nline 2\t' ; DROP TABLE contacts; --".into(),
        },
    };
    let updated = f.store.mutate(&request).unwrap();
    assert_eq!(updated.contacts[0], first.contacts[0]);
    assert_eq!(updated.contacts[1].id, second.contacts[1].id);
    assert_eq!(updated.contacts[1].handle, "Renamed-B");
    let reopened = Store::at(f.store.path.clone()).snapshot().unwrap();
    assert_eq!(updated, reopened);
    let removed = f
        .store
        .mutate(&Request {
            protocol_version: 1,
            expected_revision: 3,
            mutation: Mutation::Delete {
                id: updated.contacts[1].id.clone(),
            },
        })
        .unwrap();
    assert_eq!(removed.contacts.len(), 1);
    let again = f.store.mutate(&create(4, "Synthetic-A")).unwrap();
    assert!(
        id_number(&again.contacts[1].id).unwrap() > id_number(&updated.contacts[1].id).unwrap()
    );
    assert_eq!(again.revision, 5);
}

#[test]
fn concurrent_revision_conflicts_and_sqlite_locks_preserve_committed_data() {
    let f = Fixture::new();
    let other = Store::at(f.store.path.clone());
    let baseline = f.store.mutate(&create(0, "Synthetic-conflict")).unwrap();
    assert_eq!(
        other.mutate(&create(0, "Must-not-save")).unwrap_err(),
        Error::Conflict
    );
    assert_eq!(other.snapshot().unwrap(), baseline);
    let mut lock = f.raw();
    let tx = lock
        .transaction_with_behavior(TransactionBehavior::Immediate)
        .unwrap();
    let before = fs::read(&f.store.path).unwrap();
    assert_eq!(
        other.mutate(&create(1, "Must-not-save")).unwrap_err(),
        Error::Busy
    );
    assert_eq!(fs::read(&f.store.path).unwrap(), before);
    drop(tx);
    assert_eq!(other.snapshot().unwrap(), baseline);
}

#[test]
fn invalid_request_never_creates_storage_and_unknown_ids_do_not_change_revision() {
    let f = Fixture::new();
    for request in [
        create(0, "  "),
        create(0, &"a".repeat(81)),
        create(0, "bad\0name"),
        Request {
            protocol_version: 2,
            ..create(0, "valid")
        },
        Request {
            expected_revision: MAX_REVISION + 1,
            ..create(0, "valid")
        },
    ] {
        assert_eq!(f.store.mutate(&request).unwrap_err(), Error::Invalid);
        assert!(!f.store.path.exists());
    }
    let mut request = create(0, "😀".repeat(80).as_str());
    if let Mutation::Create { notes, .. } = &mut request.mutation {
        *notes = "😀".repeat(2000);
    }
    let baseline = f.store.mutate(&request).unwrap();
    for id in [
        "0",
        "01",
        "-1",
        "1;DROP TABLE contacts",
        "9223372036854775808",
        "",
    ] {
        assert_eq!(
            f.store
                .mutate(&Request {
                    protocol_version: 1,
                    expected_revision: 1,
                    mutation: Mutation::Delete { id: id.into() }
                })
                .unwrap_err(),
            Error::Invalid
        );
    }
    assert_eq!(
        f.store
            .mutate(&Request {
                protocol_version: 1,
                expected_revision: 1,
                mutation: Mutation::Delete { id: "77".into() }
            })
            .unwrap_err(),
        Error::NotFound
    );
    assert_eq!(f.store.snapshot().unwrap(), baseline);
}

#[test]
fn request_deserialization_rejects_unknown_fields_versions_and_invalid_standings() {
    let good = serde_json::json!({"protocolVersion":1,"expectedRevision":0,"mutation":{"kind":"create","handle":"Synthetic","displayName":"","standing":"neutral","notes":""}});
    assert!(serde_json::from_value::<Request>(good.clone()).is_ok());
    for bad in [
        {
            let mut v = good.clone();
            v["file"] = "outside".into();
            v
        },
        {
            let mut v = good.clone();
            v["mutation"]["standing"] = "verified".into();
            v
        },
        {
            let mut v = good.clone();
            v["mutation"]["path"] = "outside".into();
            v
        },
        {
            let mut v = good.clone();
            v["expectedRevision"] = (-1).into();
            v
        },
    ] {
        assert!(serde_json::from_value::<Request>(bad).is_err());
    }
}

#[test]
fn corrupt_empty_newer_wrong_app_and_unexpected_schema_are_not_modified() {
    for case in 0..7 {
        let f = Fixture::new();
        match case {
            0 => fs::write(&f.store.path, b"not SQLite: synthetic private data").unwrap(),
            1 => fs::write(&f.store.path, b"").unwrap(),
            _ => {
                f.store.mutate(&create(0, "Synthetic-preserve")).unwrap();
                let conn = f.raw();
                match case {
                    2 => conn.pragma_update(None,"user_version",99).unwrap(),
                    3 => conn.pragma_update(None,"application_id",0).unwrap(),
                    4 => conn.execute_batch("CREATE TRIGGER surprise AFTER INSERT ON contacts BEGIN DELETE FROM contacts; END").unwrap(),
                    5 => conn.execute_batch("CREATE VIEW extra AS SELECT * FROM contacts").unwrap(),
                    6 => {conn.execute("UPDATE contacts SET handle='   '",[]).unwrap();},
                    _ => unreachable!(),
                }
            }
        }
        let bytes = fs::read(&f.store.path).unwrap();
        assert!(f.store.snapshot().is_err(), "case {case}");
        assert!(
            f.store.mutate(&create(1, "Must-not-save")).is_err(),
            "case {case}"
        );
        assert_eq!(fs::read(&f.store.path).unwrap(), bytes, "case {case}");
    }
}

#[test]
fn capacity_and_oversized_file_boundaries_fail_without_truncating_data() {
    let f = Fixture::new();
    f.store.snapshot().unwrap();
    let mut conn = f.raw();
    let tx = conn.transaction().unwrap();
    for n in 0..MAX_CONTACTS {
        tx.execute(
            "INSERT INTO contacts(handle,display_name,standing,notes) VALUES(?1,'','neutral','')",
            [format!("Synthetic-{n}")],
        )
        .unwrap();
    }
    tx.commit().unwrap();
    drop(conn);
    assert_eq!(f.store.snapshot().unwrap().contacts.len(), MAX_CONTACTS);
    let before = fs::read(&f.store.path).unwrap();
    assert_eq!(
        f.store.mutate(&create(0, "Must-not-save")).unwrap_err(),
        Error::Full
    );
    assert_eq!(fs::read(&f.store.path).unwrap(), before);
    let file = fs::OpenOptions::new()
        .write(true)
        .open(&f.store.path)
        .unwrap();
    file.set_len(MAX_DATABASE_BYTES + 1).unwrap();
    drop(file);
    assert_eq!(f.store.snapshot().unwrap_err(), Error::Corrupt);
    assert_eq!(
        fs::metadata(&f.store.path).unwrap().len(),
        MAX_DATABASE_BYTES + 1
    );
}

#[test]
fn io_failures_and_symlink_locations_never_replace_existing_objects() {
    let f = Fixture::new();
    fs::create_dir(&f.store.path).unwrap();
    assert_eq!(f.store.snapshot().unwrap_err(), Error::Unavailable);
    assert!(f.store.path.is_dir());
    fs::remove_dir(&f.store.path).unwrap();
    let blocker = f.root.join("blocked");
    fs::write(&blocker, b"preserve synthetic file").unwrap();
    let bad = Store::at(blocker.join("contacts-v1.sqlite3"));
    assert_eq!(bad.snapshot().unwrap_err(), Error::Unavailable);
    assert_eq!(fs::read(&blocker).unwrap(), b"preserve synthetic file");
    #[cfg(unix)]
    {
        let target = f.root.join("target");
        fs::create_dir(&target).unwrap();
        let alias = f.root.join("alias");
        std::os::unix::fs::symlink(&target, &alias).unwrap();
        assert_eq!(
            Store::at(alias.join("contacts-v1.sqlite3"))
                .snapshot()
                .unwrap_err(),
            Error::Unavailable
        );
        assert!(fs::read_dir(target).unwrap().next().is_none());
    }
}

#[test]
fn local_surface_guard_and_redacted_errors_carry_no_personal_data() {
    assert!(permits_surface("main", true));
    for (label, approved) in [("overlay", true), ("main", false), ("other", true)] {
        assert!(!permits_surface(label, approved));
    }
    let raw = rusqlite::Error::SqliteFailure(
        rusqlite::ffi::Error::new(rusqlite::ffi::SQLITE_ERROR),
        Some("synthetic-private-note /private/path SELECT secret".into()),
    );
    let redacted = Error::from(raw);
    assert_eq!(redacted.code(), "contacts_unavailable");
    assert!(!format!("{redacted:?}").contains("synthetic"));
}

// A separate process deliberately exits without dropping its transaction/connection.
#[test]
fn crash_writer_helper() {
    let Some(path) = std::env::var_os("SC_MFD_TEST_CRASH_DB") else {
        return;
    };
    let mut conn = Connection::open(PathBuf::from(path)).unwrap();
    conn.pragma_update(None, "cache_size", 1).unwrap();
    conn.pragma_update(None, "cache_spill", true).unwrap();
    let tx = conn
        .transaction_with_behavior(TransactionBehavior::Immediate)
        .unwrap();
    tx.execute("UPDATE contacts SET notes=?1", ["uncommitted".repeat(170)])
        .unwrap();
    // Hundreds of pages force dirty data to disk while its rollback journal is hot.
    std::process::exit(73);
}

#[test]
fn abrupt_process_exit_recovers_last_commit_via_sqlite_and_removes_private_scratch() {
    let f = Fixture::new();
    f.store.snapshot().unwrap();
    let mut raw = f.raw();
    let tx = raw.transaction().unwrap();
    for n in 0..300 {
        tx.execute(
            "INSERT INTO contacts(handle,display_name,standing,notes) VALUES(?1,'','neutral',?2)",
            params![format!("Crash-fixture-{n}"), "committed".repeat(200)],
        )
        .unwrap();
    }
    tx.commit().unwrap();
    drop(raw);
    let baseline = f.store.snapshot().unwrap();
    let status = std::process::Command::new(std::env::current_exe().unwrap())
        .args(["--exact", "tests::crash_writer_helper", "--nocapture"])
        .env("SC_MFD_TEST_CRASH_DB", &f.store.path)
        .status()
        .unwrap();
    assert_eq!(status.code(), Some(73));
    let journal = PathBuf::from(format!("{}-journal", f.store.path.display()));
    assert!(fs::metadata(&journal).unwrap().len() > 512);
    // Negative control: the original read-only path cannot perform hot-journal recovery.
    let readonly =
        Connection::open_with_flags(&f.store.path, OpenFlags::SQLITE_OPEN_READ_ONLY).unwrap();
    assert!(Store::validate(&readonly).is_err());
    drop(readonly);
    assert_eq!(f.store.snapshot().unwrap(), baseline);
    assert!(fs::read_dir(&f.root).unwrap().all(|e| {
        !e.unwrap()
            .file_name()
            .to_string_lossy()
            .starts_with(".contacts-recovery-")
    }));
}

#[test]
fn unsupported_sidecars_and_invalid_recovery_input_preserve_all_source_bytes() {
    for suffix in ["-wal", "-shm", "-journal"] {
        let f = Fixture::new();
        f.store.mutate(&create(0, "Preserve-sidecars")).unwrap();
        let conn = f.raw();
        conn.pragma_update(None, "user_version", 99).unwrap();
        drop(conn);
        let sidecar = PathBuf::from(format!("{}{suffix}", f.store.path.display()));
        let bytes = if suffix == "-journal" {
            b"synthetic invalid journal".as_slice()
        } else {
            b"".as_slice()
        };
        fs::write(&sidecar, bytes).unwrap();
        let original = fs::read(&f.store.path).unwrap();
        assert!(f.store.snapshot().is_err());
        assert_eq!(fs::read(&f.store.path).unwrap(), original);
        assert_eq!(fs::read(&sidecar).unwrap(), bytes);
    }
}

#[test]
fn hot_journal_for_newer_store_is_validated_only_on_copy_and_never_changes_original() {
    let f = Fixture::new();
    f.store.snapshot().unwrap();
    let mut raw = f.raw();
    let tx = raw.transaction().unwrap();
    for n in 0..300 {
        tx.execute(
            "INSERT INTO contacts(handle,display_name,standing,notes) VALUES(?1,'','neutral',?2)",
            params![format!("Future-fixture-{n}"), "committed".repeat(200)],
        )
        .unwrap();
    }
    tx.pragma_update(None, "user_version", 99).unwrap();
    tx.commit().unwrap();
    drop(raw);
    let status = std::process::Command::new(std::env::current_exe().unwrap())
        .args(["--exact", "tests::crash_writer_helper", "--nocapture"])
        .env("SC_MFD_TEST_CRASH_DB", &f.store.path)
        .status()
        .unwrap();
    assert_eq!(status.code(), Some(73));
    let journal = PathBuf::from(format!("{}-journal", f.store.path.display()));
    let db_before = fs::read(&f.store.path).unwrap();
    let journal_before = fs::read(&journal).unwrap();
    assert_eq!(f.store.snapshot().unwrap_err(), Error::Version);
    assert_eq!(fs::read(&f.store.path).unwrap(), db_before);
    assert_eq!(fs::read(&journal).unwrap(), journal_before);
}
