//! Runs a transcription from the setup form and reports its progress.

use std::ffi::{OsStr, OsString};
use std::sync::{Arc, Mutex, PoisonError};
use std::time::{Duration, Instant};

use tafrigh::{ErrorChain, Event, TranscribeEvent};
use tafrigh_cli::cli::Cli;
use tafrigh_cli::prepare::{Prepared, prepare};
use tafrigh_cli::setup::{Plan, Run};
use tokio::sync::Notify;
use usage_rs::embedded::Outcome;

use crate::args::{self, Context, Tokens};
use crate::dto::{FailedInput, Item, ItemOutcome, ItemResult, RunEvent, RunReport, RunRequest};
use crate::logs;

/// Receives the events of a run.
pub type Sink = Arc<dyn Fn(RunEvent) + Send + Sync>;

/// The CLI's exit codes, as in `docs/cli.md`.
const EXIT_ERROR: u8 = 1;
const EXIT_FAILURES: u8 = 3;
const EXIT_INTERRUPTED: u8 = 130;

/// Runs `request` and reports progress to `sink` until it ends or `cancel` is notified, which
/// stops it as Ctrl-C stops the CLI.
pub async fn execute(
    request: &RunRequest,
    context: Context<'_>,
    sink: Sink,
    cancel: &Notify,
) -> RunReport {
    let _logs = logs::capture(request.verbose, {
        let sink = Arc::clone(&sink);
        move |line| sink(RunEvent::Log { line })
    });
    let run = match parse(request, context) {
        Ok(run) => run,
        Err(failure) => return Tally::default().report(failure.code, Some(failure.text)),
    };

    let tally = Arc::new(Mutex::new(Tally::default()));
    let record = {
        let (tally, sink) = (Arc::clone(&tally), Arc::clone(&sink));
        move |event: RunEvent| {
            tally
                .lock()
                .unwrap_or_else(PoisonError::into_inner)
                .record(&event);
            sink(event);
        }
    };
    // The model's download reports every few kilobytes: far more often than anyone can watch.
    let download = Throttle::new(Duration::from_millis(100));
    let work = async {
        let Prepared { tafrigh, inputs } = prepare(run, |downloaded, total| {
            if download.due() || downloaded >= total {
                record(RunEvent::ModelDownload { downloaded, total });
            }
        })
        .await
        .map_err(|error| format!("{error:#}"))?;
        tafrigh
            .run(inputs, &|event: Event| {
                if let Some(event) = map_event(&event) {
                    record(event);
                }
            })
            .await
            .map_err(|error| ErrorChain(&error).to_string())
    };
    let (exit_code, error) = tokio::select! {
        result = work => match result {
            Ok(_) => (None, None),
            Err(error) => (Some(EXIT_ERROR), Some(error)),
        },
        () = cancel.notified() => (Some(EXIT_INTERRUPTED), None),
    };
    let tally = std::mem::take(&mut *tally.lock().unwrap_or_else(PoisonError::into_inner));
    let exit_code = exit_code.unwrap_or(if tally.failed() > 0 { EXIT_FAILURES } else { 0 });
    tally.report(exit_code, error)
}

/// Lets something through at most once per interval.
struct Throttle {
    interval: Duration,
    last: Mutex<Option<Instant>>,
}

impl Throttle {
    fn new(interval: Duration) -> Self {
        Self {
            interval,
            last: Mutex::new(None),
        }
    }

    /// Whether it has been an interval since the last time this returned true.
    fn due(&self) -> bool {
        let mut last = self.last.lock().unwrap_or_else(PoisonError::into_inner);
        let due = last.is_none_or(|at| at.elapsed() >= self.interval);
        if due {
            *last = Some(Instant::now());
        }
        due
    }
}

/// Options the CLI rejected, in its own words.
struct Rejected {
    code: u8,
    text: String,
}

/// Checks the form's command line the way the CLI does.
fn parse(request: &RunRequest, context: Context<'_>) -> Result<Run, Rejected> {
    let mut argv = vec!["transcribe".to_owned()];
    argv.extend(args::argv(request, context));
    let argv: Vec<OsString> = argv.into_iter().map(OsString::from).collect();
    let argv: Vec<&OsStr> = argv.iter().map(OsString::as_os_str).collect();
    match usage_rs::embedded::outcome(Cli::spec(), Cli::command(), &argv, Plan::parse_from) {
        Outcome::Parsed(Plan::Transcribe(run)) => Ok(*run),
        Outcome::Parsed(_) => Err(Rejected {
            code: 2,
            text: "expected a transcription".to_owned(),
        }),
        Outcome::Exit(exit) => {
            let mut text = exit.text;
            if let Tokens::Given(tokens) = context.tokens {
                for token in tokens.split(',').map(str::trim).filter(|t| !t.is_empty()) {
                    text = text.replace(token, "***");
                }
            }
            Err(Rejected {
                code: u8::try_from(exit.code).unwrap_or(EXIT_ERROR),
                text,
            })
        }
    }
}

fn item(info: &tafrigh::ItemInfo) -> Item {
    Item {
        id: info.id.to_string(),
        title: info.title.as_deref().map(str::to_owned),
    }
}

/// The frontend's view of a library event. Events added to the library later are ignored.
fn map_event(event: &Event) -> Option<RunEvent> {
    Some(match event {
        Event::InputResolving { input } => RunEvent::InputResolving {
            input: input.to_string(),
        },
        Event::InputResolved { input, items } => RunEvent::InputResolved {
            input: input.to_string(),
            items: *items,
        },
        Event::InputFailed { input, error } => RunEvent::InputFailed {
            input: input.to_string(),
            error: ErrorChain(&**error).to_string(),
        },
        Event::ItemStarted {
            item: info,
            position,
            total,
        } => RunEvent::ItemStarted {
            item: item(info),
            position: *position,
            total: *total,
        },
        Event::ItemSkipped { item: info } => RunEvent::ItemSkipped { item: item(info) },
        Event::Downloading { item: info } => RunEvent::Downloading { item: item(info) },
        Event::FetchingCaptions { item: info } => RunEvent::FetchingCaptions { item: item(info) },
        Event::Transcribing { item: info, event } => map_transcribe(item(info), event)?,
        Event::ItemFinished {
            item: info,
            segments,
            outputs,
        } => RunEvent::ItemFinished {
            item: item(info),
            segments: *segments,
            outputs: outputs
                .iter()
                .map(|path| path.display().to_string())
                .collect(),
        },
        Event::ItemFailed { item: info, error } => RunEvent::ItemFailed {
            item: item(info),
            error: ErrorChain(&**error).to_string(),
        },
        _ => return None,
    })
}

fn map_transcribe(item: Item, event: &TranscribeEvent) -> Option<RunEvent> {
    Some(match event {
        TranscribeEvent::Started { duration } => RunEvent::DecodeStarted {
            item,
            duration: *duration,
        },
        TranscribeEvent::Decoded { seconds } => RunEvent::Decoded {
            item,
            seconds: *seconds,
        },
        TranscribeEvent::ChunkQueued { index, start, end } => RunEvent::ChunkQueued {
            item,
            index: *index,
            start: *start,
            end: *end,
        },
        TranscribeEvent::ChunkRecognized {
            index,
            start,
            end,
            empty,
        } => RunEvent::ChunkRecognized {
            item,
            index: *index,
            start: *start,
            end: *end,
            empty: *empty,
        },
        TranscribeEvent::ChunkSkipped {
            index,
            start,
            end,
            error,
        } => RunEvent::ChunkSkipped {
            item,
            index: *index,
            start: *start,
            end: *end,
            error: error.to_string(),
        },
        TranscribeEvent::Segmented { chunks } => RunEvent::Segmented {
            item,
            chunks: *chunks,
        },
        _ => return None,
    })
}

/// What happened so far, built from the events. A run that is stopped has no library report,
/// so the report always comes from here.
#[derive(Default)]
struct Tally {
    items: Vec<ItemResult>,
    failed_inputs: Vec<FailedInput>,
}

impl Tally {
    fn record(&mut self, event: &RunEvent) {
        match event {
            RunEvent::InputFailed { input, error } => self.failed_inputs.push(FailedInput {
                input: input.clone(),
                error: error.clone(),
            }),
            RunEvent::ItemSkipped { item } => self.items.push(ItemResult {
                item: item.clone(),
                outcome: ItemOutcome::Skipped,
            }),
            RunEvent::ItemFinished {
                item,
                segments,
                outputs,
            } => self.items.push(ItemResult {
                item: item.clone(),
                outcome: ItemOutcome::Transcribed {
                    segments: *segments,
                    outputs: outputs.clone(),
                },
            }),
            RunEvent::ItemFailed { item, error } => self.items.push(ItemResult {
                item: item.clone(),
                outcome: ItemOutcome::Failed {
                    error: error.clone(),
                },
            }),
            _ => {}
        }
    }

    fn count(&self, wanted: fn(&ItemOutcome) -> bool) -> usize {
        self.items.iter().filter(|r| wanted(&r.outcome)).count()
    }

    /// Failed items plus failed inputs, as the library's `RunReport::failures` counts them.
    fn failed(&self) -> usize {
        self.failed_inputs.len() + self.count(|o| matches!(o, ItemOutcome::Failed { .. }))
    }

    fn report(self, exit_code: u8, error: Option<String>) -> RunReport {
        RunReport {
            transcribed: self.count(|o| matches!(o, ItemOutcome::Transcribed { .. })),
            skipped: self.count(|o| matches!(o, ItemOutcome::Skipped)),
            failed: self.failed(),
            items: self.items,
            failed_inputs: self.failed_inputs,
            exit_code,
            error,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn lets_one_through_per_interval() {
        let slow = Throttle::new(Duration::from_secs(3600));
        assert!(slow.due());
        assert!(!slow.due());
        assert!(!slow.due());
        let instant = Throttle::new(Duration::ZERO);
        assert!(instant.due());
        assert!(instant.due());
    }
}
