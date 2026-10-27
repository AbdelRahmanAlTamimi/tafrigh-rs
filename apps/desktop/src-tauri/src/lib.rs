//! A graphical front end for the `tafrigh` library crates.

/// Starts the app.
///
/// # Panics
///
/// Panics when Tauri fails to start.
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .run(tauri::generate_context!())
        .expect("error while running the Tafrigh desktop app");
}
