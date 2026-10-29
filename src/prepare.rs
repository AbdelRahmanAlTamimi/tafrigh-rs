//! Builds the pipeline for a checked run.

use anyhow::Context;
use tafrigh::source::Input;
use tafrigh::{ChunkedTranscriber, Tafrigh};
#[cfg(feature = "cohere")]
use tafrigh_cohere::CohereRecognizer;
use tafrigh_wit::{WitError, WitRecognizer};

use crate::setup::{self, Backend, Run};

/// A pipeline ready to run, with the inputs it was built for.
pub struct Prepared {
    /// The configured pipeline.
    pub tafrigh: Tafrigh,
    /// The inputs to run it on.
    pub inputs: Vec<Input>,
}

/// Checks the external programs the run needs, sets up its backend and builds the pipeline.
///
/// `on_model_download` receives the downloaded and total bytes while Cohere's model downloads.
/// Nothing touches the network before the programs are checked, so a missing one fails fast.
#[cfg_attr(
    not(feature = "cohere"),
    expect(unused_variables, reason = "only Cohere downloads a model")
)]
pub async fn prepare(
    run: Run,
    on_model_download: impl Fn(u64, u64) + Send + Sync,
) -> anyhow::Result<Prepared> {
    let needs_ytdlp = run.inputs.iter().any(Input::is_url);
    let builder = match run.backend {
        Backend::Wit(wit) => {
            let audio = wit.audio;
            setup::check_tools(Some(&audio.decoder), needs_ytdlp.then_some(&run.ytdlp)).await?;
            let segmenter = audio.segmenter.build()?;
            let tokens = wit.wit.tokens.len();
            let recognizer = WitRecognizer::new(wit.wit)
                .await
                .map_err(|err| match err {
                    WitError::Encode(_) => {
                        anyhow::anyhow!("{err} (pass --wit-audio wav to send WAV instead)")
                    }
                    err => err.into(),
                })
                .context("setting up Wit.ai")?;
            tracing::info!(
                "Wit.ai: {tokens} token(s), language {}",
                recognizer.language()
            );
            let transcriber = ChunkedTranscriber::new(segmenter, recognizer, audio.chunks)?
                .with_decoder(audio.decoder);
            Tafrigh::builder(transcriber)
        }
        #[cfg(feature = "cohere")]
        Backend::Cohere(cohere) => {
            let audio = cohere.audio;
            setup::check_tools(Some(&audio.decoder), needs_ytdlp.then_some(&run.ytdlp)).await?;
            let segmenter = audio.segmenter.build()?;
            let model = cohere.cohere.model.clone();
            let recognizer = CohereRecognizer::load_with_progress(cohere.cohere, |progress| {
                on_model_download(progress.downloaded, progress.total);
            })
            .await
            .context("setting up Cohere Transcribe Arabic")?;
            tracing::info!(
                "Cohere Transcribe Arabic: {model} on {} ({})",
                recognizer.backend(),
                recognizer.device_name()
            );
            let transcriber = ChunkedTranscriber::new(segmenter, recognizer, audio.chunks)?
                .with_decoder(audio.decoder);
            Tafrigh::builder(transcriber)
        }
        Backend::Youtube(captions) => {
            setup::check_tools(None, Some(&run.ytdlp)).await?;
            Tafrigh::captions(captions)
        }
    };

    let tafrigh = builder
        .recursive(run.recursive)
        .output(run.output)
        .output_mode(run.output_mode)
        .ytdlp(run.ytdlp)
        .skip_existing(run.skip_existing)
        .sample(run.sample)
        .build();
    Ok(Prepared {
        tafrigh,
        inputs: run.inputs,
    })
}
