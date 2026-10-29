//! Sends the library's `tracing` logs to the log pane of the run that is going, with the
//! verbosity the CLI's `-v` gives.

use std::fmt::Write as _;
use std::sync::{Arc, Mutex, OnceLock, PoisonError};
use std::time::Instant;

use tafrigh_cli::prepare::log_filter;
use tracing::field::{Field, Visit};
use tracing::{Event, Level, Subscriber};
use tracing_subscriber::layer::{Context, SubscriberExt};
use tracing_subscriber::util::SubscriberInitExt;
use tracing_subscriber::{EnvFilter, Layer, Registry, reload};

use crate::dto::LogLine;

type Sink = Arc<dyn Fn(LogLine) + Send + Sync>;

/// Where log lines go while a run is going, and when it started.
static ACTIVE: Mutex<Option<(Sink, Instant)>> = Mutex::new(None);

static FILTER: OnceLock<reload::Handle<EnvFilter, Registry>> = OnceLock::new();

/// Installs the log subscriber. Safe to call again.
fn init() -> &'static reload::Handle<EnvFilter, Registry> {
    FILTER.get_or_init(|| {
        let (filter, handle) = reload::Layer::new(EnvFilter::new(log_filter(0)));
        // Fails only when something else installed a subscriber; then logs are not shown.
        let _ = tracing_subscriber::registry()
            .with(filter)
            .with(Forward)
            .try_init();
        handle
    })
}

/// Ends the capture when dropped.
pub struct Capture;

/// Sends log lines to `sink` until the returned value is dropped. Only one capture is active:
/// a run at a time.
pub fn capture(verbose: u8, sink: impl Fn(LogLine) + Send + Sync + 'static) -> Capture {
    let filter = init();
    // A bad filter keeps the previous one.
    let _ = filter.reload(EnvFilter::new(log_filter(verbose)));
    *ACTIVE.lock().unwrap_or_else(PoisonError::into_inner) = Some((Arc::new(sink), Instant::now()));
    Capture
}

impl Drop for Capture {
    fn drop(&mut self) {
        *ACTIVE.lock().unwrap_or_else(PoisonError::into_inner) = None;
    }
}

struct Forward;

impl<S: Subscriber> Layer<S> for Forward {
    fn on_event(&self, event: &Event<'_>, _ctx: Context<'_, S>) {
        // The lock is released before the sink runs, which may log in turn.
        let Some((sink, started)) = ACTIVE
            .lock()
            .unwrap_or_else(PoisonError::into_inner)
            .clone()
        else {
            return;
        };
        let mut text = Text::default();
        event.record(&mut text);
        sink(LogLine {
            time: clock(started),
            level: level(*event.metadata().level()),
            text: text.0,
        });
    }
}

#[derive(Default)]
struct Text(String);

impl Visit for Text {
    fn record_debug(&mut self, field: &Field, value: &dyn std::fmt::Debug) {
        if field.name() == "message" {
            let _ = write!(self.0, "{value:?}");
        } else {
            let _ = write!(self.0, " {}={value:?}", field.name());
        }
    }
}

fn level(level: Level) -> &'static str {
    match level {
        Level::ERROR => "error",
        Level::WARN => "warn",
        Level::INFO => "info",
        _ => "debug",
    }
}

/// Time since the run started, such as `01:05.250`.
fn clock(started: Instant) -> String {
    let elapsed = started.elapsed();
    format!(
        "{:02}:{:02}.{:03}",
        elapsed.as_secs() / 60,
        elapsed.as_secs() % 60,
        elapsed.subsec_millis()
    )
}
