//! A graphical front end for the `tafrigh` library crates.

pub mod args;
pub mod dto;
pub mod logs;
pub mod preflight;
pub mod quickjs;
pub mod run;
pub mod secrets;
pub mod transcript;

use std::collections::HashSet;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, PoisonError};

use tauri::ipc::Channel;
use tauri::{AppHandle, State};
use tauri_plugin_opener::OpenerExt;
use tokio::sync::Notify;

use crate::args::{Context, Tokens};
use crate::dto::{ItemOutcome, RunEvent, RunReport, RunRequest};
use crate::transcript::Transcript;

/// The run that is going, which `cancel_run` stops. One run at a time.
#[derive(Default)]
struct Running(Mutex<Option<Arc<Notify>>>);

/// The files and folders the last run wrote. The results screen may read and open only these.
#[derive(Default)]
struct Written(Mutex<HashSet<PathBuf>>);

impl Written {
    fn replace(&self, report: &RunReport, output_dir: Option<&Path>) {
        let mut paths = HashSet::new();
        paths.extend(output_dir.map(Path::to_path_buf));
        for result in &report.items {
            if let ItemOutcome::Transcribed { outputs, .. } = &result.outcome {
                for output in outputs.iter().map(PathBuf::from) {
                    paths.extend(output.parent().map(Path::to_path_buf));
                    paths.insert(output);
                }
            }
        }
        *self.0.lock().unwrap_or_else(PoisonError::into_inner) = paths;
    }

    fn check(&self, path: &str) -> Result<PathBuf, String> {
        let path = PathBuf::from(path);
        let allowed = self.0.lock().unwrap_or_else(PoisonError::into_inner);
        if allowed.contains(&path) {
            Ok(path)
        } else {
            Err(format!(
                "{} was not written by the last run",
                path.display()
            ))
        }
    }
}

/// Marks a run as going, and frees the slot when dropped, even if the run panics.
struct RunSlot<'a>(&'a Running);

impl<'a> RunSlot<'a> {
    fn take(running: &'a Running, cancel: &Arc<Notify>) -> Option<Self> {
        let mut slot = running.0.lock().unwrap_or_else(PoisonError::into_inner);
        if slot.is_some() {
            return None;
        }
        *slot = Some(Arc::clone(cancel));
        Some(Self(running))
    }
}

impl Drop for RunSlot<'_> {
    fn drop(&mut self) {
        *self.0.0.lock().unwrap_or_else(PoisonError::into_inner) = None;
    }
}

/// The command a request would run, with Wit tokens shown as `$TAFRIGH_WIT_TOKENS`.
#[tauri::command]
#[allow(
    clippy::needless_pass_by_value,
    reason = "Tauri commands take their arguments by value"
)]
fn preview_command(request: RunRequest) -> String {
    args::preview(&request, quickjs::path().as_deref())
}

/// Runs a transcription, streaming its events, and returns how it ended.
#[tauri::command]
async fn start_run(
    request: RunRequest,
    on_event: Channel<RunEvent>,
    running: State<'_, Running>,
    written: State<'_, Written>,
) -> Result<RunReport, String> {
    let cancel = Arc::new(Notify::new());
    let Some(_slot) = RunSlot::take(&running, &cancel) else {
        return Err("a run is already going".to_owned());
    };
    let sink: run::Sink = Arc::new(move |event| {
        // The window closing is the only way this fails, and then nobody is watching.
        let _ = on_event.send(event);
    });
    let tokens = match resolve_tokens(&request).await {
        Ok(tokens) => tokens,
        Err(error) => return Ok(RunReport::failed(error)),
    };
    let js_runtime = quickjs::path();
    let context = Context {
        tokens: tokens.as_deref().map_or(Tokens::None, Tokens::Given),
        js_runtime: js_runtime.as_deref(),
    };
    let report = run::execute(&request, context, sink, &cancel).await;
    written.replace(&report, request.output_dir.as_deref());
    Ok(report)
}

/// Checks the programs a request needs, so a missing one is shown before the run.
#[tauri::command]
async fn preflight(request: RunRequest) -> Vec<preflight::ToolCheck> {
    preflight::check(&request).await
}

/// The Wit tokens a request uses: the ones typed into the form, which are saved to the keychain
/// first so they are entered once, or else the saved ones.
async fn resolve_tokens(request: &RunRequest) -> Result<Option<String>, String> {
    if request.transcriber != "wit" {
        return Ok(None);
    }
    let typed = request.wit_tokens.clone().filter(|t| !t.trim().is_empty());
    tokio::task::spawn_blocking(move || match typed {
        Some(tokens) => secrets::save_wit_tokens(&tokens).map(|()| Some(tokens)),
        None => secrets::wit_tokens(),
    })
    .await
    .map_err(|error| error.to_string())?
}

/// Whether Wit tokens are saved in the keychain.
#[tauri::command]
async fn wit_tokens_saved() -> Result<bool, String> {
    tokio::task::spawn_blocking(|| secrets::wit_tokens().map(|tokens| tokens.is_some()))
        .await
        .map_err(|error| error.to_string())?
}

/// Deletes the Wit tokens saved in the keychain.
#[tauri::command]
async fn forget_wit_tokens() -> Result<(), String> {
    tokio::task::spawn_blocking(secrets::forget_wit_tokens)
        .await
        .map_err(|error| error.to_string())?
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

/// The transcript in the best of an item's output files, for the results screen.
#[tauri::command]
#[allow(
    clippy::needless_pass_by_value,
    reason = "Tauri commands take their arguments by value"
)]
fn read_transcript(
    outputs: Vec<String>,
    written: State<'_, Written>,
) -> Result<Option<Transcript>, String> {
    let outputs = outputs
        .iter()
        .map(|output| written.check(output))
        .collect::<Result<Vec<_>, _>>()?;
    transcript::read(&outputs)
}

/// Opens a file the last run wrote with the program the system picks for it.
#[tauri::command]
#[allow(
    clippy::needless_pass_by_value,
    reason = "Tauri commands take their arguments by value"
)]
fn open_path(path: String, app: AppHandle, written: State<'_, Written>) -> Result<(), String> {
    let path = written.check(&path)?;
    app.opener()
        .open_path(path.to_string_lossy(), None::<&str>)
        .map_err(|error| error.to_string())
}

/// Shows a file or folder the last run wrote in the system's file manager.
#[tauri::command]
#[allow(
    clippy::needless_pass_by_value,
    reason = "Tauri commands take their arguments by value"
)]
fn reveal_path(path: String, app: AppHandle, written: State<'_, Written>) -> Result<(), String> {
    let path = written.check(&path)?;
    app.opener()
        .reveal_item_in_dir(path)
        .map_err(|error| error.to_string())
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
        .manage(Written::default())
        .invoke_handler(tauri::generate_handler![
            preview_command,
            preflight,
            start_run,
            cancel_run,
            wit_tokens_saved,
            forget_wit_tokens,
            read_transcript,
            open_path,
            reveal_path
        ])
        .run(tauri::generate_context!())
        .expect("error while running the Tafrigh desktop app");
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::dto::{Item, ItemResult};

    fn report(outputs: &[&str]) -> RunReport {
        RunReport {
            items: vec![ItemResult {
                item: Item {
                    id: "lecture".into(),
                    title: None,
                },
                outcome: ItemOutcome::Transcribed {
                    segments: 1,
                    outputs: outputs.iter().map(|output| (*output).to_owned()).collect(),
                },
            }],
            failed_inputs: Vec::new(),
            transcribed: 1,
            skipped: 0,
            failed: 0,
            exit_code: 0,
            error: None,
        }
    }

    #[test]
    fn only_what_the_last_run_wrote_can_be_read_or_opened() {
        let written = Written::default();
        written.replace(&report(&["/out/lecture.srt"]), Some(Path::new("/out")));
        assert!(written.check("/out/lecture.srt").is_ok());
        assert!(written.check("/out").is_ok());
        assert!(written.check("/etc/passwd").is_err());
        assert!(written.check("/out/../etc/passwd").is_err());
        // A new run forgets the old one's files.
        written.replace(&report(&["/other/b.txt"]), None);
        assert!(written.check("/out/lecture.srt").is_err());
        assert!(written.check("/other/b.txt").is_ok());
    }
}
