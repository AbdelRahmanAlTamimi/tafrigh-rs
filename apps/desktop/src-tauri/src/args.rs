//! Turns the setup form into the command line the CLI would parse, so a run uses the CLI's own
//! option checks and defaults, and the command preview shows exactly what runs.

use std::fmt::Display;
use std::path::Path;

use tafrigh::source::Input;

use crate::dto::RunRequest;

/// What the command shows for Wit tokens.
const TOKENS_PLACEHOLDER: &str = "$TAFRIGH_WIT_TOKENS";

/// Where the Wit tokens in the arguments come from.
#[derive(Debug, Clone, Copy)]
pub enum Tokens<'a> {
    /// The run has none, or the backend doesn't use them.
    None,
    /// The tokens themselves, for a run. Only ever held in memory.
    Given(&'a str),
    /// The environment variable the CLI reads, for the command preview.
    Env,
}

/// The backend a run uses. It decides which options are passed: the CLI rejects an option the
/// backend doesn't use, but the form keeps values for backends the person switched away from.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Backend {
    Wit,
    Cohere,
    Youtube,
}

impl Backend {
    fn parse(name: &str) -> Option<Self> {
        match name {
            "wit" => Some(Self::Wit),
            "cohere" => Some(Self::Cohere),
            "youtube" => Some(Self::Youtube),
            _ => None,
        }
    }

    fn audio(self) -> bool {
        self != Self::Youtube
    }
}

/// What the arguments need besides the form: where the Wit tokens come from, and the JavaScript
/// runtime yt-dlp is pointed at.
#[derive(Debug, Clone, Copy)]
pub struct Context<'a> {
    /// The Wit tokens.
    pub tokens: Tokens<'a>,
    /// The `qjs` program that comes with the app.
    pub js_runtime: Option<&'a Path>,
}

impl Context<'_> {
    /// No tokens and no JavaScript runtime.
    pub const NONE: Context<'static> = Context {
        tokens: Tokens::None,
        js_runtime: None,
    };
}

/// Whether the run uses yt-dlp: for captions, or for any link.
pub fn uses_ytdlp(request: &RunRequest) -> bool {
    request.transcriber == "youtube"
        || request
            .inputs
            .iter()
            .any(|input| Input::parse(input).is_url())
}

struct Builder(Vec<String>);

impl Builder {
    fn flag(&mut self, name: &str, on: bool) {
        if on {
            self.0.push(name.to_owned());
        }
    }

    fn value(&mut self, name: &str, value: Option<impl Display>) {
        if let Some(value) = value {
            self.0.push(name.to_owned());
            self.0.push(value.to_string());
        }
    }

    fn path(&mut self, name: &str, value: Option<&std::path::Path>) {
        self.value(name, value.map(|path| path.display()));
    }
}

/// The arguments after the program name. An unknown transcriber is passed on unchanged, so the
/// CLI's own check reports it.
pub fn argv(request: &RunRequest, context: Context<'_>) -> Vec<String> {
    let Context { tokens, js_runtime } = context;
    let backend = Backend::parse(&request.transcriber);
    let audio = backend.is_none_or(Backend::audio);
    let wit = backend == Some(Backend::Wit);
    let cohere = backend == Some(Backend::Cohere);
    let advanced = &request.advanced;
    let mut args = Builder(request.inputs.clone());

    args.value("--transcriber", Some(&request.transcriber));
    args.value("--language", request.language.as_deref());
    args.flag("-r", request.recursive && backend != Some(Backend::Youtube));
    args.path("-o", request.output_dir.as_deref());
    args.value("--output-mode", request.output_mode.as_deref());
    if !request.formats.is_empty() {
        args.value("-f", Some(request.formats.join(",")));
    }
    args.flag("--words", request.words && !cohere);
    args.flag("--skip-existing", request.skip_existing);
    args.value("--min-words", advanced.min_words);
    args.flag("--keep-uncompacted", advanced.keep_uncompacted);
    args.value("--sample", advanced.sample);

    if audio {
        args.value("--vad", advanced.vad.as_deref());
        args.value("--max-chunk", advanced.max_chunk);
        match advanced.merge {
            Some(true) => args.flag("--merge", true),
            Some(false) => args.flag("--no-merge", true),
            None => {}
        }
        args.value("--vad-threshold", advanced.vad_threshold);
        args.value("--min-speech-ms", advanced.min_speech_ms);
        args.value("--min-silence-ms", advanced.min_silence_ms);
        args.value("--speech-pad-ms", advanced.speech_pad_ms);
        args.value("--pad", advanced.pad);
        args.value("--pad-noise", advanced.pad_noise);
        args.value("--on-chunk-error", advanced.on_chunk_error.as_deref());
        args.path("--ffmpeg", advanced.ffmpeg.as_deref());
        args.path("--ffprobe", advanced.ffprobe.as_deref());
    }
    if wit {
        args.value("--resend-gaps", advanced.resend_gaps);
        match tokens {
            Tokens::None => {}
            Tokens::Given(tokens) => args.value("--wit-token", Some(tokens)),
            Tokens::Env => args.value("--wit-token", Some(TOKENS_PLACEHOLDER)),
        }
        args.value("--wit-rps", advanced.wit_rps);
        args.value("--wit-concurrency", advanced.wit_concurrency);
        args.value("--wit-attempts", advanced.wit_attempts);
        args.value("--wit-max-audio", advanced.wit_max_audio);
        args.value("--wit-endpoint", advanced.wit_endpoint.as_deref());
        args.value("--wit-audio", advanced.wit_audio.as_deref());
        args.value("--wit-api-url", advanced.wit_api_url.as_deref());
        args.value("--wit-api-version", advanced.wit_api_version.as_deref());
    }
    if cohere {
        args.value("--model", advanced.model.as_deref());
        args.value("--device", advanced.device.as_deref());
        args.path("--model-dir", advanced.model_dir.as_deref());
    }
    // yt-dlp's own runtime comes first, so the person's arguments can still change it.
    let runtime = js_runtime.filter(|_| uses_ytdlp(request)).map(|path| {
        format!(
            "--js-runtimes {}",
            shell_words::quote(&format!("quickjs:{}", path.display()))
        )
    });
    let yt_dlp_args = match (runtime, advanced.yt_dlp_args.as_deref()) {
        (Some(runtime), Some(extra)) => Some(format!("{runtime} {extra}")),
        (Some(runtime), None) => Some(runtime),
        (None, extra) => extra.map(str::to_owned),
    };
    args.value("--yt-dlp-args", yt_dlp_args);
    args.path("--download-dir", advanced.download_dir.as_deref());
    args.flag("--save-metadata", advanced.save_metadata);
    args.path("--yt-dlp", advanced.yt_dlp.as_deref());
    args.0
}

/// The command as a person would type it, with Wit tokens shown as `$TAFRIGH_WIT_TOKENS`.
pub fn preview(request: &RunRequest, js_runtime: Option<&Path>) -> String {
    let mut words = vec!["tafrigh".to_owned()];
    words.extend(
        argv(
            request,
            Context {
                tokens: Tokens::Env,
                js_runtime,
            },
        )
        .iter()
        .map(|word| {
            if word == TOKENS_PLACEHOLDER {
                format!("\"{TOKENS_PLACEHOLDER}\"")
            } else {
                shell_words::quote(word).into_owned()
            }
        }),
    );
    words.join(" ")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::dto::Advanced;

    fn wit() -> RunRequest {
        RunRequest {
            inputs: vec!["lectures".into(), "my talk.mp3".into()],
            transcriber: "wit".into(),
            recursive: true,
            output_dir: Some("out dir".into()),
            formats: vec!["srt".into(), "txt".into()],
            skip_existing: true,
            ..RunRequest::default()
        }
    }

    #[test]
    fn previews_the_command_with_the_token_variable_and_quoted_paths() {
        assert_eq!(
            preview(
                &RunRequest {
                    wit_tokens: Some("secret-token".into()),
                    ..wit()
                },
                None,
            ),
            "tafrigh lectures 'my talk.mp3' --transcriber wit -r -o 'out dir' -f srt,txt \
             --skip-existing --wit-token \"$TAFRIGH_WIT_TOKENS\""
        );
    }

    #[test]
    fn the_preview_never_contains_typed_tokens() {
        let request = RunRequest {
            wit_tokens: Some("secret-token".into()),
            ..wit()
        };
        assert!(!preview(&request, None).contains("secret-token"));
        let context = Context {
            tokens: Tokens::Given("secret-token"),
            ..Context::NONE
        };
        assert!(argv(&request, context).contains(&"secret-token".to_owned()));
    }

    #[test]
    fn leaves_out_options_the_backend_does_not_use() {
        let request = RunRequest {
            transcriber: "youtube".into(),
            language: Some("ar".into()),
            words: true,
            advanced: Advanced {
                max_chunk: Some(20.0),
                wit_rps: Some(2.0),
                model: Some("q4_k_m".into()),
                ffmpeg: Some("ffmpeg".into()),
                ..Advanced::default()
            },
            ..wit()
        };
        let args = argv(
            &request,
            Context {
                tokens: Tokens::Env,
                ..Context::NONE
            },
        );
        for unused in [
            "-r",
            "--max-chunk",
            "--wit-rps",
            "--model",
            "--ffmpeg",
            "--wit-token",
        ] {
            assert!(!args.iter().any(|arg| arg == unused), "{unused}");
        }
        assert!(args.contains(&"--words".to_owned()));
    }

    #[test]
    fn points_yt_dlp_at_the_bundled_runtime_before_the_persons_arguments() {
        let runtime = Some(Path::new("/opt/Tafrigh App/qjs"));
        let context = Context {
            js_runtime: runtime,
            ..Context::NONE
        };
        let youtube = |request: &RunRequest| {
            let args = argv(request, context);
            args.iter()
                .position(|arg| arg == "--yt-dlp-args")
                .map(|at| args[at + 1].clone())
        };
        let mut request = RunRequest {
            inputs: vec!["https://youtu.be/abc".into()],
            transcriber: "youtube".into(),
            ..RunRequest::default()
        };
        assert_eq!(
            youtube(&request).as_deref(),
            Some("--js-runtimes 'quickjs:/opt/Tafrigh App/qjs'")
        );
        request.advanced.yt_dlp_args = Some("--cookies c.txt".into());
        assert_eq!(
            youtube(&request).as_deref(),
            Some("--js-runtimes 'quickjs:/opt/Tafrigh App/qjs' --cookies c.txt")
        );
        // Local files never reach yt-dlp.
        assert_eq!(youtube(&wit()), None);
    }

    #[test]
    fn passes_merge_in_both_directions() {
        let merge = |merge| {
            argv(
                &RunRequest {
                    advanced: Advanced {
                        merge,
                        ..Advanced::default()
                    },
                    ..wit()
                },
                Context::NONE,
            )
        };
        assert!(merge(Some(true)).contains(&"--merge".to_owned()));
        assert!(merge(Some(false)).contains(&"--no-merge".to_owned()));
        assert!(!merge(None).iter().any(|arg| arg.contains("merge")));
    }
}
