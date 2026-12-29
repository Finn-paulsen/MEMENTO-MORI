use std::{
    fs,
    io::{self, Write},
    path::Path,
};
use tauri::Manager;

fn write_slot(dir: &Path, slot: u8, data: &str) -> io::Result<()> {
    if slot > 5 || data.is_empty() || data.len() > 268435456 {
        return Err(io::Error::other("Ungültiger Speicherplatz oder Dateigröße"));
    }
    fs::create_dir_all(dir)?;
    let temp = dir.join(format!("{slot}-{}.tmp", std::process::id()));
    let mut f = fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&temp)?;
    let result = (|| {
        f.write_all(data.as_bytes())?;
        f.sync_all()?;
        drop(f);
        fs::rename(&temp, dir.join(format!("{slot}.json")))
    })();
    if result.is_err() {
        let _ = fs::remove_file(temp);
    }
    result
}
#[tauri::command]
pub(crate) async fn spielstand(
    app: tauri::AppHandle,
    slot: u8,
    data: Option<String>,
) -> Result<Option<String>, String> {
    if slot > 5 {
        return Err("Unbekannter Platz".into());
    }
    let dir = app
        .path()
        .app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("Saves");
    if let Some(text) = data {
        write_slot(&dir, slot, &text).map_err(|e| e.to_string())?;
        return Ok(None);
    }
    match fs::read_to_string(dir.join(format!("{slot}.json"))) {
        Ok(text) => Ok(Some(text)),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}
#[cfg(test)]
#[test]
fn slots() {
    let dir = std::env::temp_dir().join(format!("mm-slots-{}", std::process::id()));
    fs::create_dir(&dir).unwrap();
    for i in 0..=5 {
        write_slot(&dir, i, "alt").unwrap();
    }
    write_slot(&dir, 1, "neu").unwrap();
    assert!(write_slot(&dir, 6, "test").is_err());
    assert!(write_slot(&dir, 1, "").is_err());
    for i in 0..=5 {
        let p = dir.join(format!("{i}.json"));
        assert_eq!(
            fs::read_to_string(&p).unwrap(),
            if i == 1 { "neu" } else { "alt" }
        );
        fs::remove_file(p).unwrap();
    }
    fs::remove_dir(dir).unwrap();
}
