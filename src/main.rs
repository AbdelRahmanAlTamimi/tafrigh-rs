//! `tafrigh`: transcribe with Wit.ai or Cohere Transcribe Arabic, or retrieve existing
//! [YouTube](https://www.youtube.com) captions.

mod command;
mod ui;

use std::process::ExitCode;
use std::sync::Arc;
use std::time::Duration;

use tafrigh::Event;
use tafrigh_cli::prepare::{Prepared, prepare};
#[cfg(feature = "cohere")]
use tafrigh_cli::setup::Backend;
use tafrigh_cli::setup::{Plan, Run};
use tracing_subscriber::EnvFilter;

use crate::ui::Ui;

// Exit codes, also declared in `cli` for the Usage spec and reference docs: 0 success, 1 error,
// 2 invalid arguments (Usage's own code).
/// The run finished, but some inputs or items failed.
const EXIT_FAILURES: u8 = 3;
/// Interrupted with Ctrl-C.
const EXIT_INTERRUPTED: u8 = 130;

fn main() -> ExitCode {
    let plan = match command::parse() {
        Ok(plan) => plan,
        Err(code) => return code,
    };
    let result = match plan {
        Plan::Transcribe(run) => return transcribe(*run),
        Plan::Completions(args) => command::completions(&args),
        Plan::Spec => command::spec(),
    };
    match result {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("error: {error:#}");
            ExitCode::FAILURE
        }
    }
}

fn transcribe(run: Run) -> ExitCode {
    let ui = Arc::new(Ui::new(run.quiet));
    init_logging(run.verbose, &ui);

    let runtime = tokio::runtime::Builder::new_multi_thread()
        .enable_all()
        .build()
        .expect("tokio runtime");
    let result = runtime.block_on(async {
        tokio::select! {
            result = start(run, &ui) => result,
            _ = tokio::signal::ctrl_c() => {
                ui.clear();
                eprintln!("interrupted");
                Ok(ExitCode::from(EXIT_INTERRUPTED))
            }
        }
    });
    // Dropping the run closed its channels; decoder threads notice, stop and kill ffmpeg.
    runtime.shutdown_timeout(Duration::from_secs(2));

    result.unwrap_or_else(|err| {
        ui.clear();
        eprintln!("error: {err:#}");
        ExitCode::FAILURE
    })
}

async fn start(run: Run, ui: &Ui) -> anyhow::Result<ExitCode> {
    #[cfg(feature = "cohere")]
    let download = match &run.backend {
        Backend::Cohere(cohere) => {
            Some(ui.download(format!("Cohere Transcribe Arabic {}", cohere.cohere.model)))
        }
        _ => None,
    };
    let prepared = prepare(run, |downloaded, total| {
        #[cfg(feature = "cohere")]
        if let Some(download) = &download {
            download.update(downloaded, total);
        }
        #[cfg(not(feature = "cohere"))]
        let _ = (downloaded, total);
    })
    .await;
    #[cfg(feature = "cohere")]
    if let Some(download) = &download {
        download.finish();
    }
    let Prepared { tafrigh, inputs } = prepared?;

    let report = tafrigh
        .run(inputs, &|event: Event| ui.handle(event))
        .await?;
    ui.summary(&report);
    Ok(if report.failures() > 0 {
        ExitCode::from(EXIT_FAILURES)
    } else {
        ExitCode::SUCCESS
    })
}

fn init_logging(verbose: u8, ui: &Ui) {
    let default = match verbose {
        0 => {
            "warn,tafrigh=info,tafrigh_wit=info,tafrigh_cohere=info,tafrigh_youtube=info,\
             tafrigh_cli=info,transcribe_cpp=error"
        }
        1 => {
            "warn,tafrigh=debug,tafrigh_wit=debug,tafrigh_cohere=debug,tafrigh_youtube=debug,\
             tafrigh_cli=debug,transcribe_cpp=info"
        }
        _ => {
            "info,tafrigh=trace,tafrigh_wit=trace,tafrigh_cohere=trace,tafrigh_youtube=trace,\
             tafrigh_cli=trace,transcribe_cpp=debug"
        }
    };
    let filter = EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new(default));
    tracing_subscriber::fmt()
        .with_env_filter(filter)
        .with_target(false)
        .without_time()
        .with_ansi(std::io::IsTerminal::is_terminal(&std::io::stderr()))
        .with_writer(ui.log_writer())
        .init();
}
