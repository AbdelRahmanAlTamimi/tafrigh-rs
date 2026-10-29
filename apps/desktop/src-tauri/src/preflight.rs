//! Checks the external programs a run would use, so a missing one is reported before the run,
//! with what to do about it.

use std::ffi::OsString;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};
use std::process::Stdio;

use serde::Serialize;
use tafrigh::audio::Decoder;
use tafrigh::source::YtDlp;
use tafrigh::{Error, ErrorChain};

use crate::args::uses_ytdlp;
use crate::dto::RunRequest;
use crate::quickjs;

/// How a program checked out.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Status {
    /// It runs.
    Ok,
    /// The system has no such program.
    NotFound,
    /// It exists but can't be run.
    NotExecutable,
    /// It failed in some other way; see the detail.
    Failed,
}

/// One program's check.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct ToolCheck {
    /// `ffmpeg`, `ffprobe`, `yt-dlp` or `qjs`.
    pub tool: &'static str,
    /// What was tried.
    pub program: String,
    /// The result.
    pub status: Status,
    /// What the system said, for `failed`.
    pub detail: Option<String>,
}

/// The program a tool setting names: the form's path, else the environment variable the CLI
/// reads, else the name looked up on `PATH`.
fn program(chosen: Option<&Path>, variable: &str, default: &str) -> PathBuf {
    chosen
        .map(Path::to_path_buf)
        .or_else(|| std::env::var_os(variable).map(PathBuf::from))
        .unwrap_or_else(|| PathBuf::from(default))
}

fn result(tool: &'static str, program: &Path, outcome: Result<(), Error>) -> ToolCheck {
    let (status, detail) = match outcome {
        Ok(()) => (Status::Ok, None),
        Err(Error::ToolUnavailable { source, .. }) => match source.kind() {
            ErrorKind::NotFound => (Status::NotFound, None),
            ErrorKind::PermissionDenied => (Status::NotExecutable, None),
            _ => (Status::Failed, Some(source.to_string())),
        },
        Err(error) => (Status::Failed, Some(ErrorChain(&error).to_string())),
    };
    ToolCheck {
        tool,
        program: program.display().to_string(),
        status,
        detail,
    }
}

/// Runs `program` with `flag` once, which shows that it exists and can be started.
async fn check_runs(tool: &'static str, program: &Path, flag: &str) -> ToolCheck {
    let outcome = tokio::process::Command::new(program)
        .arg(flag)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .kill_on_drop(true)
        .status()
        .await;
    let (status, detail) = match outcome {
        Ok(_) => (Status::Ok, None),
        Err(error) => match error.kind() {
            ErrorKind::NotFound => (Status::NotFound, None),
            ErrorKind::PermissionDenied => (Status::NotExecutable, None),
            _ => (Status::Failed, Some(error.to_string())),
        },
    };
    ToolCheck {
        tool,
        program: program.display().to_string(),
        status,
        detail,
    }
}

/// The `qjs` program that comes with the app.
async fn check_qjs() -> ToolCheck {
    match quickjs::path() {
        Some(path) => check_runs("qjs", &path, "--help").await,
        None => ToolCheck {
            tool: "qjs",
            program: "qjs".into(),
            status: Status::NotFound,
            detail: None,
        },
    }
}

/// Checks the programs `request` needs: ffmpeg to decode audio (and ffprobe, which is optional),
/// yt-dlp for links and captions, and the JavaScript runtime that comes with the app for yt-dlp.
pub async fn check(request: &RunRequest) -> Vec<ToolCheck> {
    let advanced = &request.advanced;
    let mut checks = Vec::new();
    if matches!(request.transcriber.as_str(), "wit" | "cohere") {
        let ffmpeg = program(advanced.ffmpeg.as_deref(), "TAFRIGH_FFMPEG", "ffmpeg");
        let ffprobe = program(advanced.ffprobe.as_deref(), "TAFRIGH_FFPROBE", "ffprobe");
        let outcome = Decoder::new(&ffmpeg, &ffprobe).check().await;
        checks.push(result("ffmpeg", &ffmpeg, outcome));
        // Only for progress percentages, so the app says so but does not insist.
        checks.push(check_runs("ffprobe", &ffprobe, "-version").await);
    }
    if uses_ytdlp(request) {
        let yt_dlp = program(advanced.yt_dlp.as_deref(), "TAFRIGH_YT_DLP", "yt-dlp");
        let outcome = YtDlp::new(OsString::from("."))
            .program(&yt_dlp)
            .check()
            .await;
        checks.push(result("yt-dlp", &yt_dlp, outcome));
        checks.push(check_qjs().await);
    }
    checks
}
