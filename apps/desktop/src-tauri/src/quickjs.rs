//! The `qjs` program that comes with the app, so yt-dlp always has a JavaScript runtime for
//! `YouTube` without Deno or Node installed.

use std::path::PathBuf;

/// Where the installer put `qjs`: beside the app's own program.
pub fn path() -> Option<PathBuf> {
    let name = if cfg!(windows) { "qjs.exe" } else { "qjs" };
    let path = std::env::current_exe().ok()?.parent()?.join(name);
    path.is_file().then_some(path)
}
