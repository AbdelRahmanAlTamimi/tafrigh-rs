//! A graphical front end for the `tafrigh` library crates.

pub mod args;
pub mod dto;
pub mod logs;
pub mod run;

use std::sync::{Arc, Mutex, PoisonError};

use tauri::State;
use tauri::ipc::Channel;
use tokio::sync::Notify;

use crate::args::Tokens;
use crate::dto::{RunEvent, RunReport, RunRequest};

/// The run that is going, which `cancel_run` stops. One run at a time.
#[derive(Default)]
struct Running(Mutex<Option<Arc<Notify>>>);

/// The command a request would run, with Wit tokens shown as `$TAFRIGH_WIT_TOKENS`.
#[tauri::command]
#[allow(
    clippy::needless_pass_by_value,
    reason = "Tauri commands take their arguments by value"
)]
fn preview_command(request: RunRequest) -> String {
    args::preview(&request)
}

/// Runs a transcription, streaming its events, and returns how it ended.
#[tauri::command]
async fn start_run(
    request: RunRequest,
    on_event: Channel<RunEvent>,
    running: State<'_, Running>,
) -> Result<RunReport, String> {
    let cancel = Arc::new(Notify::new());
    {
        let mut slot = running.0.lock().unwrap_or_else(PoisonError::into_inner);
        if slot.is_some() {
            return Err("a run is already going".to_owned());
        }
        *slot = Some(Arc::clone(&cancel));
    }
    let sink: run::Sink = Arc::new(move |event| {
        // The window closing is the only way this fails, and then nobody is watching.
        let _ = on_event.send(event);
    });
    let tokens = request.wit_tokens.clone();
    let tokens = tokens.as_deref().map_or(Tokens::None, Tokens::Given);
    let report = run::execute(&request, tokens, sink, &cancel).await;
    *running.0.lock().unwrap_or_else(PoisonError::into_inner) = None;
    Ok(report)
}

/// Stops the run that is going, as Ctrl-C stops the CLI.
#[tauri::command]
#[allow(
    clippy::needless_pass_by_value,
    reason = "Tauri commands take their arguments by value"
)]
fn cancel_run(running: State<'_, Running>) {
    if let Some(cancel) = &*running.0.lock().unwrap_or_else(PoisonError::into_inner) {
        cancel.notify_one();
    }
}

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
        .manage(Running::default())
        .invoke_handler(tauri::generate_handler![
            preview_command,
            start_run,
            cancel_run
        ])
        .run(tauri::generate_context!())
        .expect("error while running the Tafrigh desktop app");
}
