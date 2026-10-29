//! The `QuickJS` program that comes with the app, so yt-dlp always has a JavaScript runtime for
//! `YouTube` without Deno or Node installed. It is installed as `tafrigh-qjs` to stay clear of a
//! `qjs` the system has; yt-dlp is given its full path, so the name does not matter to it.

use std::path::PathBuf;

/// Where the installer put `tafrigh-qjs`: beside the app's own program.
pub fn path() -> Option<PathBuf> {
    let name = if cfg!(windows) {
        "tafrigh-qjs.exe"
    } else {
        "tafrigh-qjs"
    };
    let path = std::env::current_exe().ok()?.parent()?.join(name);
    path.is_file().then_some(path)
}
