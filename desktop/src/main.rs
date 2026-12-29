#![windows_subsystem = "windows"]
mod stand;
fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![stand::spielstand])
        .run(tauri::generate_context!())
        .expect("Memento Mori");
}
