//! Private, manually authored contacts. No network, game-state, export or logging interface.
#[cfg(test)]
mod tests;
use rusqlite::{
    Connection, OpenFlags, TransactionBehavior, config::DbConfig, limits::Limit, params,
};
use serde::{Deserialize, Serialize};
use std::{
    fs,
    io::{Read, Write},
    path::{Path, PathBuf},
    time::Duration,
};

pub const MAX_CONTACTS: usize = 500;
pub const MAX_REVISION: u64 = 9_007_199_254_740_991;
const MAX_DATABASE_BYTES: u64 = 16 * 1024 * 1024;
const APPLICATION_ID: i64 = 0x53434d46;
const CONTACT_SQL: &str = "CREATE TABLE contacts (id INTEGER PRIMARY KEY AUTOINCREMENT, handle TEXT NOT NULL, display_name TEXT NOT NULL, standing TEXT NOT NULL CHECK (standing IN ('friendly','neutral','hostile')), notes TEXT NOT NULL) STRICT";
const META_SQL: &str = "CREATE TABLE contacts_meta (singleton INTEGER PRIMARY KEY CHECK (singleton = 1), revision INTEGER NOT NULL CHECK (revision >= 0 AND revision <= 9007199254740991)) STRICT";

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Standing {
    Friendly,
    Neutral,
    Hostile,
}
impl Standing {
    fn text(self) -> &'static str {
        match self {
            Self::Friendly => "friendly",
            Self::Neutral => "neutral",
            Self::Hostile => "hostile",
        }
    }
    fn parse(value: &str) -> Result<Self, Error> {
        match value {
            "friendly" => Ok(Self::Friendly),
            "neutral" => Ok(Self::Neutral),
            "hostile" => Ok(Self::Hostile),
            _ => Err(Error::Corrupt),
        }
    }
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Contact {
    pub id: String,
    pub handle: String,
    pub display_name: String,
    pub standing: Standing,
    pub notes: String,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Snapshot {
    pub protocol_version: u8,
    pub revision: u64,
    pub contacts: Vec<Contact>,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Request {
    pub protocol_version: u8,
    pub expected_revision: u64,
    pub mutation: Mutation,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(
    tag = "kind",
    rename_all = "snake_case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum Mutation {
    Create {
        handle: String,
        display_name: String,
        standing: Standing,
        notes: String,
    },
    Update {
        id: String,
        handle: String,
        display_name: String,
        standing: Standing,
        notes: String,
    },
    Delete {
        id: String,
    },
}

/// Deliberately carries no SQL, path, handle, note or OS error text across IPC/log boundaries.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Error {
    Unavailable,
    Busy,
    Corrupt,
    Version,
    ReadOnly,
    Conflict,
    Invalid,
    Full,
    NotFound,
    StoreChanged,
    ForbiddenSurface,
}
impl Error {
    pub fn code(self) -> &'static str {
        match self {
            Self::Unavailable => "contacts_unavailable",
            Self::Busy => "contacts_busy",
            Self::Corrupt => "contacts_corrupt",
            Self::Version => "contacts_version",
            Self::ReadOnly => "contacts_read_only",
            Self::Conflict => "contacts_conflict",
            Self::Invalid => "contacts_invalid",
            Self::Full => "contacts_full",
            Self::NotFound => "contacts_not_found",
            Self::StoreChanged => "contacts_store_changed",
            Self::ForbiddenSurface => "contacts_forbidden_surface",
        }
    }
}
impl From<rusqlite::Error> for Error {
    fn from(value: rusqlite::Error) -> Self {
        use rusqlite::ErrorCode;
        match value.sqlite_error_code() {
            Some(ErrorCode::DatabaseBusy | ErrorCode::DatabaseLocked) => Self::Busy,
            Some(ErrorCode::ReadOnly | ErrorCode::PermissionDenied | ErrorCode::DiskFull) => {
                Self::ReadOnly
            }
            Some(ErrorCode::DatabaseCorrupt | ErrorCode::NotADatabase) => Self::Corrupt,
            _ => Self::Unavailable,
        }
    }
}

pub fn permits_surface(label: &str, approved_local_url: bool) -> bool {
    label == "main" && approved_local_url
}

fn id_number(value: &str) -> Result<i64, Error> {
    if value.is_empty()
        || value.len() > 19
        || value.starts_with('0')
        || !value.bytes().all(|c| c.is_ascii_digit())
    {
        return Err(Error::Invalid);
    }
    value
        .parse::<i64>()
        .ok()
        .filter(|n| *n > 0)
        .ok_or(Error::Invalid)
}
fn valid_text(value: &str, max: usize, multiline: bool) -> bool {
    value.chars().count() <= max
        && !value
            .chars()
            .any(|c| c.is_control() && !(multiline && matches!(c, '\n' | '\r' | '\t')))
}
fn validate_fields(handle: &str, display: &str, notes: &str) -> Result<(), Error> {
    if handle.trim().is_empty()
        || !valid_text(handle, 80, false)
        || !valid_text(display, 100, false)
        || !valid_text(notes, 2000, true)
    {
        return Err(Error::Invalid);
    }
    Ok(())
}
impl Request {
    pub fn validate(&self) -> Result<(), Error> {
        if self.protocol_version != 1 || self.expected_revision > MAX_REVISION {
            return Err(Error::Invalid);
        }
        match &self.mutation {
            Mutation::Create {
                handle,
                display_name,
                notes,
                ..
            } => validate_fields(handle, display_name, notes),
            Mutation::Update {
                id,
                handle,
                display_name,
                notes,
                ..
            } => {
                id_number(id)?;
                validate_fields(handle, display_name, notes)
            }
            Mutation::Delete { id } => id_number(id).map(|_| ()),
        }
    }
}

/// A fixed native-owned path, never accepted from a renderer request. Opening is lazy.
pub struct Store {
    path: PathBuf,
}
impl Store {
    pub fn at(path: PathBuf) -> Self {
        Self { path }
    }

    fn check_location(&self) -> Result<(), Error> {
        #[cfg(windows)]
        {
            use std::path::{Component, Prefix};
            if !matches!(self.path.components().next(), Some(Component::Prefix(prefix)) if matches!(prefix.kind(), Prefix::Disk(_) | Prefix::VerbatimDisk(_)))
            {
                return Err(Error::Unavailable);
            }
        }
        for parent in self.path.ancestors().skip(1) {
            if parent.as_os_str().is_empty() {
                continue;
            }
            match fs::symlink_metadata(parent) {
                Ok(info) => {
                    if !info.is_dir() || info.file_type().is_symlink() {
                        return Err(Error::Unavailable);
                    }
                    #[cfg(windows)]
                    {
                        use std::os::windows::fs::MetadataExt;
                        if info.file_attributes() & 0x400 != 0 {
                            return Err(Error::Unavailable);
                        }
                    }
                }
                Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
                Err(_) => return Err(Error::Unavailable),
            }
        }
        Ok(())
    }

    fn check_file(&self) -> Result<bool, Error> {
        match fs::symlink_metadata(&self.path) {
            Ok(info) => {
                if !info.is_file() || info.file_type().is_symlink() {
                    return Err(Error::Unavailable);
                }
                #[cfg(windows)]
                {
                    use std::os::windows::fs::MetadataExt;
                    if info.file_attributes() & 0x400 != 0 {
                        return Err(Error::Unavailable);
                    }
                }
                if info.len() == 0 || info.len() > MAX_DATABASE_BYTES {
                    return Err(Error::Corrupt);
                }
                Ok(true)
            }
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(false),
            Err(_) => Err(Error::Unavailable),
        }
    }

    fn configure(conn: &Connection) -> Result<(), Error> {
        conn.busy_timeout(Duration::from_millis(250))?;
        conn.set_db_config(DbConfig::SQLITE_DBCONFIG_TRUSTED_SCHEMA, false)?;
        conn.set_db_config(DbConfig::SQLITE_DBCONFIG_DEFENSIVE, true)?;
        conn.set_limit(Limit::SQLITE_LIMIT_LENGTH, 12000)?;
        conn.set_limit(Limit::SQLITE_LIMIT_SQL_LENGTH, 16384)?;
        conn.set_limit(Limit::SQLITE_LIMIT_COLUMN, 16)?;
        conn.set_limit(Limit::SQLITE_LIMIT_VARIABLE_NUMBER, 16)?;
        conn.set_limit(Limit::SQLITE_LIMIT_ATTACHED, 0)?;
        conn.set_limit(Limit::SQLITE_LIMIT_TRIGGER_DEPTH, 0)?;
        // No extension-loading cargo feature or extension API is exposed.
        Ok(())
    }

    fn validate(conn: &Connection) -> Result<Snapshot, Error> {
        let version: i64 = conn
            .pragma_query_value(None, "user_version", |row| row.get(0))
            .map_err(|_| Error::Corrupt)?;
        if version != 1 {
            return Err(Error::Version);
        }
        let application: i64 = conn
            .pragma_query_value(None, "application_id", |row| row.get(0))
            .map_err(|_| Error::Corrupt)?;
        if application != APPLICATION_ID {
            return Err(Error::Corrupt);
        }
        let expected = [
            ("table", "contacts", "contacts", CONTACT_SQL),
            ("table", "contacts_meta", "contacts_meta", META_SQL),
            (
                "table",
                "sqlite_sequence",
                "sqlite_sequence",
                "CREATE TABLE sqlite_sequence(name,seq)",
            ),
        ];
        let mut stmt = conn
            .prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY name")
            .map_err(|_| Error::Corrupt)?;
        let schema = stmt
            .query_map([], |row| {
                Ok((
                    row.get::<_, String>(0)?,
                    row.get::<_, String>(1)?,
                    row.get::<_, String>(2)?,
                    row.get::<_, String>(3)?,
                ))
            })
            .map_err(|_| Error::Corrupt)?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|_| Error::Corrupt)?;
        if schema.len() != expected.len()
            || !schema.iter().zip(expected).all(|(got, want)| {
                got.0 == want.0 && got.1 == want.1 && got.2 == want.2 && got.3 == want.3
            })
        {
            return Err(Error::Corrupt);
        }
        let integrity: String = conn
            .query_row("PRAGMA quick_check(1)", [], |row| row.get(0))
            .map_err(|_| Error::Corrupt)?;
        if integrity != "ok" {
            return Err(Error::Corrupt);
        }
        let meta: Vec<(i64, i64)> = conn
            .prepare("SELECT singleton,revision FROM contacts_meta")
            .map_err(|_| Error::Corrupt)?
            .query_map([], |row| Ok((row.get(0)?, row.get(1)?)))
            .map_err(|_| Error::Corrupt)?
            .collect::<Result<_, _>>()
            .map_err(|_| Error::Corrupt)?;
        if meta.len() != 1 || meta[0].0 != 1 || meta[0].1 < 0 || meta[0].1 as u64 > MAX_REVISION {
            return Err(Error::Corrupt);
        }
        let mut contacts = Vec::new();
        let mut stmt = conn
            .prepare(
                "SELECT id,handle,display_name,standing,notes FROM contacts ORDER BY id LIMIT 501",
            )
            .map_err(|_| Error::Corrupt)?;
        let mut rows = stmt.query([]).map_err(|_| Error::Corrupt)?;
        while let Some(row) = rows.next().map_err(|_| Error::Corrupt)? {
            let id: i64 = row.get(0).map_err(|_| Error::Corrupt)?;
            let handle: String = row.get(1).map_err(|_| Error::Corrupt)?;
            let display_name: String = row.get(2).map_err(|_| Error::Corrupt)?;
            let standing: String = row.get(3).map_err(|_| Error::Corrupt)?;
            let notes: String = row.get(4).map_err(|_| Error::Corrupt)?;
            if id <= 0
                || contacts.len() >= MAX_CONTACTS
                || handle.trim() != handle
                || display_name.trim() != display_name
                || validate_fields(&handle, &display_name, &notes).is_err()
            {
                return Err(Error::Corrupt);
            }
            contacts.push(Contact {
                id: id.to_string(),
                handle,
                display_name,
                standing: Standing::parse(&standing)?,
                notes,
            });
        }
        let sequences: Vec<(String, i64)> = conn
            .prepare("SELECT name,seq FROM sqlite_sequence")
            .map_err(|_| Error::Corrupt)?
            .query_map([], |row| Ok((row.get(0)?, row.get(1)?)))
            .map_err(|_| Error::Corrupt)?
            .collect::<Result<_, _>>()
            .map_err(|_| Error::Corrupt)?;
        let maximum = contacts
            .last()
            .map_or(0, |c| c.id.parse::<i64>().unwrap_or(i64::MAX));
        if sequences.len() > 1
            || sequences
                .iter()
                .any(|(name, seq)| name != "contacts" || *seq < maximum || *seq < 0)
            || (maximum > 0 && sequences.len() != 1)
        {
            return Err(Error::Corrupt);
        }
        Ok(Snapshot {
            protocol_version: 1,
            revision: meta[0].1 as u64,
            contacts,
        })
    }

    fn initialize(&self) -> Result<(), Error> {
        let parent = self.path.parent().ok_or(Error::Unavailable)?;
        let parent_existed = parent.exists();
        fs::create_dir_all(parent).map_err(|_| Error::Unavailable)?;
        #[cfg(unix)]
        if !parent_existed {
            use std::os::unix::fs::PermissionsExt;
            fs::set_permissions(parent, fs::Permissions::from_mode(0o700))
                .map_err(|_| Error::Unavailable)?;
        }
        #[cfg(not(unix))]
        let _ = parent_existed;
        let mut conn = Connection::open_with_flags(
            &self.path,
            OpenFlags::SQLITE_OPEN_READ_WRITE
                | OpenFlags::SQLITE_OPEN_CREATE
                | OpenFlags::SQLITE_OPEN_NO_MUTEX
                | OpenFlags::SQLITE_OPEN_NOFOLLOW,
        )?;
        Self::configure(&conn)?;
        // A competing instance may have created the file between the metadata check and open.
        let count: i64 =
            conn.query_row("SELECT count(*) FROM sqlite_schema", [], |row| row.get(0))?;
        if count > 0 {
            Self::validate(&conn)?;
            return Ok(());
        }
        conn.pragma_update(None, "journal_mode", "DELETE")?;
        conn.pragma_update(None, "synchronous", "FULL")?;
        conn.pragma_update(None, "max_page_count", 4096)?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        tx.execute(CONTACT_SQL, [])?;
        tx.execute(META_SQL, [])?;
        tx.execute(
            "INSERT INTO contacts_meta(singleton,revision) VALUES(1,0)",
            [],
        )?;
        tx.pragma_update(None, "application_id", APPLICATION_ID)?;
        tx.pragma_update(None, "user_version", 1)?;
        tx.commit()?;
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            fs::set_permissions(&self.path, fs::Permissions::from_mode(0o600))
                .map_err(|_| Error::Unavailable)?;
        }
        Ok(())
    }

    fn open_read(&self) -> Result<Connection, Error> {
        self.check_location()?;
        if !self.check_file()? {
            self.initialize()?;
        }
        self.recover_journal()?;
        let conn = Connection::open_with_flags(
            &self.path,
            OpenFlags::SQLITE_OPEN_READ_ONLY
                | OpenFlags::SQLITE_OPEN_NO_MUTEX
                | OpenFlags::SQLITE_OPEN_NOFOLLOW,
        )?;
        Self::configure(&conn)?;
        Ok(conn)
    }

    fn bounded_copy(source: &Path, target: &Path, maximum: u64) -> Result<(), Error> {
        let mut input = fs::File::open(source)
            .map_err(|_| Error::Busy)?
            .take(maximum + 1);
        let mut output = fs::OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(target)
            .map_err(|_| Error::Unavailable)?;
        let copied = std::io::copy(&mut input, &mut output).map_err(|_| Error::Busy)?;
        if copied > maximum {
            return Err(Error::Corrupt);
        }
        output.flush().map_err(|_| Error::Unavailable)?;
        Ok(())
    }

    fn recover_journal(&self) -> Result<(), Error> {
        let sidecar = |suffix: &str| {
            let mut path = self.path.as_os_str().to_os_string();
            path.push(suffix);
            PathBuf::from(path)
        };
        for suffix in ["-wal", "-shm"] {
            match fs::symlink_metadata(sidecar(suffix)) {
                Ok(_) => return Err(Error::Corrupt),
                Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
                Err(_) => return Err(Error::Unavailable),
            }
        }
        let journal = sidecar("-journal");
        let info = match fs::symlink_metadata(&journal) {
            Ok(info) => info,
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(()),
            Err(_) => return Err(Error::Unavailable),
        };
        if !info.is_file() || info.file_type().is_symlink() || info.len() > MAX_DATABASE_BYTES * 2 {
            return Err(Error::Corrupt);
        }
        #[cfg(windows)]
        {
            use std::os::windows::fs::MetadataExt;
            if info.file_attributes() & 0x400 != 0 {
                return Err(Error::Corrupt);
            }
        }
        if info.len() == 0 {
            return Ok(());
        }
        // A read-only SQLite connection cannot replay a HOT rollback journal. Ask SQLite to
        // recover a bounded private COPY first. Only a fully validated recovered copy grants
        // permission for the same established engine to recover the original. Never parse or
        // replay journal bytes ourselves, and never "repair" an unknown/newer source schema.
        let parent = self.path.parent().ok_or(Error::Unavailable)?;
        let scratch = tempfile::Builder::new()
            .prefix(".contacts-recovery-")
            .tempdir_in(parent)
            .map_err(|_| Error::Unavailable)?;
        let copy = scratch.path().join("contacts-v1.sqlite3");
        Self::bounded_copy(&self.path, &copy, MAX_DATABASE_BYTES)?;
        Self::bounded_copy(
            &journal,
            &scratch.path().join("contacts-v1.sqlite3-journal"),
            MAX_DATABASE_BYTES * 2,
        )?;
        let mut recovered = Connection::open_with_flags(
            &copy,
            OpenFlags::SQLITE_OPEN_READ_WRITE
                | OpenFlags::SQLITE_OPEN_NO_MUTEX
                | OpenFlags::SQLITE_OPEN_NOFOLLOW,
        )?;
        Self::configure(&recovered)?;
        {
            let tx = recovered.transaction()?;
            Self::validate(&tx)?;
        }
        drop(recovered);
        // A concurrently active writer is handled by SQLite locking. An inconsistent racing
        // copy fails validation without changing the source; the UI offers a deliberate Retry.
        let mut original = Connection::open_with_flags(
            &self.path,
            OpenFlags::SQLITE_OPEN_READ_WRITE
                | OpenFlags::SQLITE_OPEN_NO_MUTEX
                | OpenFlags::SQLITE_OPEN_NOFOLLOW,
        )?;
        Self::configure(&original)?;
        {
            let tx = original.transaction()?;
            Self::validate(&tx)?;
        }
        Ok(())
    }

    pub fn snapshot(&self) -> Result<Snapshot, Error> {
        let mut conn = self.open_read()?;
        let tx = conn.transaction()?;
        Self::validate(&tx)
    }

    pub fn mutate(&self, request: &Request) -> Result<Snapshot, Error> {
        request.validate()?;
        // Existing schemas/content are checked through a read-only connection before any
        // write-affecting PRAGMA or migration. Invalid/newer databases are never reset.
        self.snapshot()?;
        if !self.check_file()? {
            return Err(Error::StoreChanged);
        }
        let mut conn = Connection::open_with_flags(
            &self.path,
            OpenFlags::SQLITE_OPEN_READ_WRITE
                | OpenFlags::SQLITE_OPEN_NO_MUTEX
                | OpenFlags::SQLITE_OPEN_NOFOLLOW,
        )?;
        Self::configure(&conn)?;
        // Revalidate the reopened file before changing journal settings (same-user replacement
        // during this narrow gap is outside the local-user trust boundary).
        {
            let tx = conn.transaction()?;
            Self::validate(&tx)?;
        }
        let journal: String = conn.pragma_query_value(None, "journal_mode", |row| row.get(0))?;
        if journal != "delete" {
            return Err(Error::Corrupt);
        }
        conn.pragma_update(None, "synchronous", "FULL")?;
        conn.pragma_update(None, "max_page_count", 4096)?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let current = Self::validate(&tx)?;
        if current.revision != request.expected_revision {
            return Err(Error::Conflict);
        }
        if current.revision == MAX_REVISION {
            return Err(Error::Full);
        }
        match &request.mutation {
            Mutation::Create {
                handle,
                display_name,
                standing,
                notes,
            } => {
                if current.contacts.len() >= MAX_CONTACTS {
                    return Err(Error::Full);
                }
                tx.execute(
                    "INSERT INTO contacts(handle,display_name,standing,notes) VALUES(?1,?2,?3,?4)",
                    params![handle.trim(), display_name.trim(), standing.text(), notes],
                )?;
            }
            Mutation::Update {
                id,
                handle,
                display_name,
                standing,
                notes,
            } => {
                if tx.execute("UPDATE contacts SET handle=?1,display_name=?2,standing=?3,notes=?4 WHERE id=?5", params![handle.trim(),display_name.trim(),standing.text(),notes,id_number(id)?])? != 1 { return Err(Error::NotFound); }
            }
            Mutation::Delete { id } => {
                if tx.execute("DELETE FROM contacts WHERE id=?1", [id_number(id)?])? != 1 {
                    return Err(Error::NotFound);
                }
            }
        }
        tx.execute(
            "UPDATE contacts_meta SET revision=revision+1 WHERE singleton=1",
            [],
        )?;
        let result = Self::validate(&tx)?;
        tx.commit()?;
        Ok(result)
    }
}
