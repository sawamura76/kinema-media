//! Copy an older music fork's library into the neutral application data folder.
//! The old folder is retained: saved absolute artwork paths can still use it.
use std::{fs, path::Path};
use rusqlite::{Connection, OpenFlags};

pub fn migrate(destination: &Path) -> Result<(), String> {
    if destination.join("library.db").exists() { return Ok(()); }
    let Some(parent) = destination.parent() else { return Ok(()); };
    if !parent.exists() { return Ok(()); }
    let mut candidates = Vec::new();
    for entry in fs::read_dir(parent).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        let name = entry.file_name().to_string_lossy().into_owned();
        if name.starts_with("local.") && name.ends_with(".kinema-music")
            && entry.file_type().map_err(|e| e.to_string())?.is_dir()
            && entry.path().join("library.db").is_file() {
            candidates.push(entry.path());
        }
    }
    if candidates.is_empty() { return Ok(()); }
    if candidates.len() != 1 {
        return Err("Several older Kinema music libraries were found. Keep the one you want in the application data folder and move the others aside before restarting. No library has been changed.".into());
    }
    let source = &candidates[0];
    fs::create_dir_all(destination).map_err(|e| e.to_string())?;
    let pending = destination.join("library-migration.pending.db");
    // Retry only our unfinished snapshot; never replace a completed library.
    if pending.exists() { fs::remove_file(&pending).map_err(|e| e.to_string())?; }
    let result = (|| -> Result<(), String> {
        let connection = Connection::open_with_flags(source.join("library.db"), OpenFlags::SQLITE_OPEN_READ_ONLY)
            .map_err(|e| e.to_string())?;
        connection.busy_timeout(std::time::Duration::from_secs(5)).map_err(|e| e.to_string())?;
        // SQLite produces a consistent snapshot, including committed WAL data.
        connection.execute("VACUUM INTO ?1", [pending.to_string_lossy()]).map_err(|e| e.to_string())?;
        for entry in fs::read_dir(source).map_err(|e| e.to_string())? {
            let entry = entry.map_err(|e| e.to_string())?;
            let name = entry.file_name();
            if name.to_string_lossy().starts_with("library.db") { continue; }
            copy_tree(&entry.path(), &destination.join(name))?;
        }
        fs::rename(&pending, destination.join("library.db")).map_err(|e| e.to_string())?;
        Ok(())
    })();
    result.map_err(|e| format!("Rewind:Replay Media Center could not copy the older library into its new data folder. The original library is unchanged. Close older Kinema versions and try again.\n\n{e}"))
}

fn copy_tree(source: &Path, destination: &Path) -> Result<(), String> {
    let metadata = fs::symlink_metadata(source).map_err(|e| e.to_string())?;
    if metadata.file_type().is_symlink() { return Ok(()); }
    if metadata.is_dir() {
        fs::create_dir_all(destination).map_err(|e| e.to_string())?;
        for entry in fs::read_dir(source).map_err(|e| e.to_string())? {
            let entry = entry.map_err(|e| e.to_string())?;
            copy_tree(&entry.path(), &destination.join(entry.file_name()))?;
        }
    } else if metadata.is_file() {
        fs::copy(source, destination).map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    fn root() -> std::path::PathBuf {
        static NEXT: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
        let p = std::env::temp_dir().join(format!("kinema-migration-{}-{}-{}", std::process::id(), crate::util::now_secs(), NEXT.fetch_add(1, std::sync::atomic::Ordering::Relaxed)));
        fs::create_dir_all(&p).unwrap(); p
    }
    fn library(path: &Path, value: i64) -> Connection {
        fs::create_dir_all(path).unwrap();
        let db = Connection::open(path.join("library.db")).unwrap();
        db.execute_batch("PRAGMA journal_mode=WAL; CREATE TABLE example(value INTEGER);").unwrap();
        db.execute("INSERT INTO example VALUES (?1)", [value]).unwrap(); db
    }
    fn value(path: &Path) -> i64 {
        Connection::open(path.join("library.db")).unwrap().query_row("SELECT value FROM example", [], |r| r.get(0)).unwrap()
    }
    #[test]
    fn copies_wal_artwork_settings_and_keeps_original() {
        let root = root(); let old = root.join("local.previous.kinema-music"); let new = root.join("local.kinema.media");
        let db = library(&old, 42);
        fs::create_dir_all(old.join("artwork")).unwrap();
        fs::write(old.join("artwork/cover.jpg"), b"cover").unwrap();
        fs::write(old.join("settings.json"), b"settings").unwrap();
        fs::create_dir_all(&new).unwrap(); // WebView may already have made this.
        migrate(&new).unwrap();
        assert_eq!(value(&new), 42); assert_eq!(value(&old), 42);
        assert_eq!(fs::read(new.join("artwork/cover.jpg")).unwrap(), b"cover");
        assert_eq!(fs::read(new.join("settings.json")).unwrap(), b"settings");
        assert!(!new.join("library.db-wal").exists());
        drop(db); fs::remove_dir_all(root).unwrap();
    }
    #[test]
    fn existing_library_is_never_overwritten() {
        let root = root(); let old = root.join("local.previous.kinema-music"); let new = root.join("local.kinema.media");
        drop(library(&old, 1)); drop(library(&new, 2)); migrate(&new).unwrap();
        assert_eq!(value(&new), 2); fs::remove_dir_all(root).unwrap();
    }
    #[test]
    fn fresh_install_and_ambiguous_libraries() {
        let root = root(); let new = root.join("local.kinema.media");
        migrate(&new).unwrap(); assert!(!new.exists());
        drop(library(&root.join("local.one.kinema-music"), 1));
        drop(library(&root.join("local.two.kinema-music"), 2));
        assert!(migrate(&new).unwrap_err().contains("Several")); assert!(!new.exists());
        fs::remove_dir_all(root).unwrap();
    }
    #[test]
    fn failed_copy_can_retry_without_publishing_partial_database() {
        let root = root(); let old = root.join("local.previous.kinema-music"); let new = root.join("local.kinema.media");
        drop(library(&old, 7)); fs::create_dir_all(old.join("artwork")).unwrap();
        fs::create_dir_all(&new).unwrap(); fs::write(new.join("artwork"), b"collision").unwrap();
        assert!(migrate(&new).is_err()); assert!(!new.join("library.db").exists());
        fs::remove_file(new.join("artwork")).unwrap(); migrate(&new).unwrap(); assert_eq!(value(&new), 7);
        fs::remove_dir_all(root).unwrap();
    }
}

/// Repair only application-owned cached art, never a cover beside the media.
/// Older libraries store absolute paths; a copied cache must use its new root.
pub(super) fn rebased_artwork_path(stored: &str, data: &Path) -> Option<String> {
    let normalized = stored.replace('\\', "/");
    let parts: Vec<_> = normalized.split('/').collect();
    if parts.len() < 3 { return None; }
    let name = parts[parts.len()-1];
    let owner = parts[parts.len()-3];
    if parts[parts.len()-2] != "artwork" || name.is_empty() || name == "." || name == ".."
        || !(owner == "local.kinema.media" || (owner.starts_with("local.") && owner.ends_with(".kinema-music"))) { return None; }
    let candidate = data.join("artwork").join(name);
    if candidate == Path::new(stored) || !candidate.is_file() { return None; }
    Some(candidate.to_string_lossy().into_owned())
}

pub(super) fn repair_music_artwork(conn: &Connection, data: &Path) -> Result<usize, String> {
    let paths = conn.prepare("SELECT DISTINCT artwork FROM music_tracks WHERE artwork IS NOT NULL")
        .map_err(|e| e.to_string())?.query_map([], |r| r.get::<_,String>(0))
        .map_err(|e| e.to_string())?.collect::<Result<Vec<_>,_>>().map_err(|e| e.to_string())?;
    let repairs:Vec<_> = paths.into_iter().filter_map(|old| rebased_artwork_path(&old,data).map(|new|(old,new))).collect();
    if repairs.is_empty() { return Ok(0); }
    let tx = conn.unchecked_transaction().map_err(|e| e.to_string())?;
    tx.execute_batch("CREATE TEMP TABLE music_art_rebase(old TEXT PRIMARY KEY, new TEXT NOT NULL);").map_err(|e| e.to_string())?;
    {
        let mut insert=tx.prepare("INSERT INTO music_art_rebase VALUES (?1,?2)").map_err(|e| e.to_string())?;
        for (old,new) in repairs { insert.execute([old,new]).map_err(|e| e.to_string())?; }
    }
    let count=tx.execute("UPDATE music_tracks SET artwork=(SELECT new FROM music_art_rebase WHERE old=music_tracks.artwork) WHERE artwork IN (SELECT old FROM music_art_rebase)",[]).map_err(|e| e.to_string())?;
    tx.execute_batch("DROP TABLE music_art_rebase;").map_err(|e| e.to_string())?;
    tx.commit().map_err(|e| e.to_string())?;
    Ok(count)
}

#[cfg(test)]
mod artwork_tests {
    use super::*;
    #[test]
    fn copied_cache_rebases_music_covers_once_without_touching_external_or_missing_art() {
        let root=std::env::temp_dir().join(format!("kinema-cache-rebase-{}",std::process::id()));
        fs::create_dir_all(root.join("artwork")).unwrap();fs::write(root.join("artwork/cover.jpg"),b"cover").unwrap();
        let old="C:\\Users\\Account\\AppData\\Roaming\\local.previous.kinema-music\\artwork\\cover.jpg";
        let external="D:/Music/Album/cover.jpg";
        let conn=Connection::open_in_memory().unwrap();conn.execute_batch("CREATE TABLE music_tracks(artwork TEXT);").unwrap();
        for path in [old,old,external,"C:/Old/local.previous.kinema-music/artwork/missing.jpg"] {conn.execute("INSERT INTO music_tracks VALUES (?1)",[path]).unwrap();}
        assert_eq!(repair_music_artwork(&conn,&root).unwrap(),2);
        assert_eq!(repair_music_artwork(&conn,&root).unwrap(),0);
        let first:String=conn.query_row("SELECT artwork FROM music_tracks LIMIT 1",[],|r|r.get(0)).unwrap();assert_eq!(Path::new(&first),root.join("artwork").join("cover.jpg"));
        assert!(rebased_artwork_path(external,&root).is_none());
        assert!(rebased_artwork_path("C:/unrelated/artwork/cover.jpg",&root).is_none());
        assert!(rebased_artwork_path("C:/local.previous.kinema-music/artwork/../cover.jpg",&root).is_none());
        fs::remove_dir_all(root).unwrap();
    }
}
