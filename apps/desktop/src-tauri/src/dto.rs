//! What the frontend sends and receives. Names are camelCase on the wire; `src/ipc.ts` mirrors
//! these types.

use std::path::PathBuf;

use serde::{Deserialize, Serialize};

/// The setup form. Options left out take the CLI's defaults, because they never reach the
/// command line that is parsed.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct RunRequest {
    /// Files, folders and URLs.
    pub inputs: Vec<String>,
    /// `wit`, `cohere` or `youtube`.
    pub transcriber: String,
    /// `--language`.
    pub language: Option<String>,
    /// `-r`.
    pub recursive: bool,
    /// `-o`.
    pub output_dir: Option<PathBuf>,
    /// `--output-mode`.
    pub output_mode: Option<String>,
    /// `-f`, such as `["srt", "txt"]`. Empty means the CLI's default, `all`.
    pub formats: Vec<String>,
    /// `--words`.
    pub words: bool,
    /// `--skip-existing`.
    pub skip_existing: bool,
    /// `-v` count: 0, 1 or 2.
    pub verbose: u8,
    /// Wit tokens typed into the form, comma-separated. Never logged or put in a command line.
    pub wit_tokens: Option<String>,
    /// Every other option.
    pub advanced: Advanced,
}

/// Advanced options. Only the ones set are passed on.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Advanced {
    /// `--min-words`.
    pub min_words: Option<u32>,
    /// `--keep-uncompacted`.
    pub keep_uncompacted: bool,
    /// `--sample`.
    pub sample: Option<u32>,
    /// `--vad`.
    pub vad: Option<String>,
    /// `--max-chunk`.
    pub max_chunk: Option<f64>,
    /// `--merge` or `--no-merge`.
    pub merge: Option<bool>,
    /// `--vad-threshold`.
    pub vad_threshold: Option<f64>,
    /// `--min-speech-ms`.
    pub min_speech_ms: Option<u32>,
    /// `--min-silence-ms`.
    pub min_silence_ms: Option<u32>,
    /// `--speech-pad-ms`.
    pub speech_pad_ms: Option<u32>,
    /// `--pad`.
    pub pad: Option<f64>,
    /// `--pad-noise`.
    pub pad_noise: Option<f64>,
    /// `--resend-gaps`.
    pub resend_gaps: Option<f64>,
    /// `--on-chunk-error`.
    pub on_chunk_error: Option<String>,
    /// `--wit-rps`.
    pub wit_rps: Option<f64>,
    /// `--wit-concurrency`.
    pub wit_concurrency: Option<u32>,
    /// `--wit-attempts`.
    pub wit_attempts: Option<u32>,
    /// `--wit-max-audio`.
    pub wit_max_audio: Option<f64>,
    /// `--wit-endpoint`.
    pub wit_endpoint: Option<String>,
    /// `--wit-audio`.
    pub wit_audio: Option<String>,
    /// `--wit-api-url`.
    pub wit_api_url: Option<String>,
    /// `--wit-api-version`.
    pub wit_api_version: Option<String>,
    /// `--model`.
    pub model: Option<String>,
    /// `--device`.
    pub device: Option<String>,
    /// `--model-dir`.
    pub model_dir: Option<PathBuf>,
    /// `--yt-dlp-args`.
    pub yt_dlp_args: Option<String>,
    /// `--download-dir`.
    pub download_dir: Option<PathBuf>,
    /// `--save-metadata`.
    pub save_metadata: bool,
    /// `--yt-dlp`.
    pub yt_dlp: Option<PathBuf>,
    /// `--ffmpeg`.
    pub ffmpeg: Option<PathBuf>,
    /// `--ffprobe`.
    pub ffprobe: Option<PathBuf>,
}

/// A media item in events.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Item {
    /// Output file stem, unique within a run.
    pub id: String,
    /// A video title or file name.
    pub title: Option<String>,
}

/// One log line.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LogLine {
    /// Time since the run started, such as `00:12.345`.
    pub time: String,
    /// `info`, `warn`, `error` or `debug`.
    pub level: &'static str,
    /// The message.
    pub text: String,
}

/// Progress of a run, in the order it happens.
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum RunEvent {
    /// An input is being expanded into items.
    InputResolving {
        /// The input as given.
        input: String,
    },
    /// An input was expanded.
    InputResolved {
        /// The input as given.
        input: String,
        /// Number of items found.
        items: usize,
    },
    /// An input could not be expanded.
    InputFailed {
        /// The input as given.
        input: String,
        /// The error chain.
        error: String,
    },
    /// Work on an item started.
    #[serde(rename_all = "camelCase")]
    ItemStarted {
        /// The item.
        item: Item,
        /// 1-based position within its input.
        position: usize,
        /// Number of items in its input.
        total: usize,
    },
    /// An item was skipped because its outputs exist.
    ItemSkipped {
        /// The item.
        item: Item,
    },
    /// An item's audio is downloading.
    Downloading {
        /// The item.
        item: Item,
    },
    /// Existing captions are being retrieved.
    FetchingCaptions {
        /// The item.
        item: Item,
    },
    /// Decoding started.
    DecodeStarted {
        /// The item.
        item: Item,
        /// Container duration in seconds, when known.
        duration: Option<f64>,
    },
    /// Audio was decoded up to a position.
    Decoded {
        /// The item.
        item: Item,
        /// Seconds decoded.
        seconds: f64,
    },
    /// A chunk was queued for recognition.
    ChunkQueued {
        /// The item.
        item: Item,
        /// Position of the chunk in the file, from 0.
        index: usize,
        /// Start in seconds.
        start: f64,
        /// End in seconds.
        end: f64,
    },
    /// A chunk was recognized.
    ChunkRecognized {
        /// The item.
        item: Item,
        /// Position of the chunk in the file, from 0.
        index: usize,
        /// Start in seconds.
        start: f64,
        /// End in seconds.
        end: f64,
        /// No text came back.
        empty: bool,
    },
    /// A chunk failed and was left out.
    ChunkSkipped {
        /// The item.
        item: Item,
        /// Position of the chunk in the file, from 0.
        index: usize,
        /// Start in seconds.
        start: f64,
        /// End in seconds.
        end: f64,
        /// Why recognition failed.
        error: String,
    },
    /// All audio was decoded and segmented.
    Segmented {
        /// The item.
        item: Item,
        /// Final number of chunks.
        chunks: usize,
    },
    /// An item was transcribed and its files written.
    ItemFinished {
        /// The item.
        item: Item,
        /// Segments before compaction.
        segments: usize,
        /// Files written.
        outputs: Vec<String>,
    },
    /// An item failed; the run goes on.
    ItemFailed {
        /// The item.
        item: Item,
        /// The error chain.
        error: String,
    },
    /// Cohere's model is downloading.
    ModelDownload {
        /// Bytes received.
        downloaded: u64,
        /// Bytes expected.
        total: u64,
    },
    /// A log line.
    Log {
        /// The line.
        line: LogLine,
    },
}

/// What happened to an item.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(tag = "status", rename_all = "camelCase")]
pub enum ItemOutcome {
    /// Transcribed and written.
    Transcribed {
        /// Segments before compaction.
        segments: usize,
        /// Files written.
        outputs: Vec<String>,
    },
    /// Skipped because its outputs exist.
    Skipped,
    /// Failed.
    Failed {
        /// The error chain.
        error: String,
    },
}

/// One item of the final report.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct ItemResult {
    /// The item.
    pub item: Item,
    /// What happened to it.
    #[serde(flatten)]
    pub outcome: ItemOutcome,
}

/// An input that could not be expanded.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct FailedInput {
    /// The input as given.
    pub input: String,
    /// The error chain.
    pub error: String,
}

/// How a run ended. The exit code follows `docs/cli.md`: 0 success, 1 error, 2 invalid
/// arguments, 3 some inputs or items failed, 130 stopped.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RunReport {
    /// Items in the order they finished.
    pub items: Vec<ItemResult>,
    /// Inputs that could not be expanded.
    pub failed_inputs: Vec<FailedInput>,
    /// Items transcribed.
    pub transcribed: usize,
    /// Items skipped.
    pub skipped: usize,
    /// Failed items plus failed inputs.
    pub failed: usize,
    /// The exit status.
    pub exit_code: u8,
    /// Why the run stopped early, for exit codes 1 and 2.
    pub error: Option<String>,
}

impl RunReport {
    /// A run that could not start or finish, with the reason.
    pub fn failed(error: impl Into<String>) -> Self {
        Self {
            items: Vec::new(),
            failed_inputs: Vec::new(),
            transcribed: 0,
            skipped: 0,
            failed: 0,
            exit_code: 1,
            error: Some(error.into()),
        }
    }
}
