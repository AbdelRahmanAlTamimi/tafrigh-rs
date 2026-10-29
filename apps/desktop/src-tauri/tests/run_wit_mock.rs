//! Runs the app's run service headlessly against a mock Wit server: no window, no credentials.

use std::path::Path;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use tafrigh_desktop_lib::args::{Context, Tokens};
use tafrigh_desktop_lib::dto::{Advanced, ItemOutcome, RunEvent, RunReport, RunRequest};
use tafrigh_desktop_lib::run::{self, Sink};
use tokio::sync::Notify;
use wiremock::matchers::{header, method, path};
use wiremock::{Mock, MockServer, ResponseTemplate};

const TOKEN: &str = "test-token-1234";

/// Runs share the process-wide log capture, so they take turns.
static ONE_RUN_AT_A_TIME: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

/// One second of silence as 16 kHz mono 16-bit WAV. Fixed windows turn it into one chunk.
fn write_wav(path: &Path) {
    let data_size = 32_000_u32;
    let mut wav = Vec::new();
    wav.extend(b"RIFF");
    wav.extend((36 + data_size).to_le_bytes());
    wav.extend(b"WAVEfmt ");
    wav.extend(16_u32.to_le_bytes());
    wav.extend(1_u16.to_le_bytes());
    wav.extend(1_u16.to_le_bytes());
    wav.extend(16_000_u32.to_le_bytes());
    wav.extend(32_000_u32.to_le_bytes());
    wav.extend(2_u16.to_le_bytes());
    wav.extend(16_u16.to_le_bytes());
    wav.extend(b"data");
    wav.extend(data_size.to_le_bytes());
    wav.resize(44 + data_size as usize, 0);
    std::fs::write(path, wav).unwrap();
}

fn transcription(text: &str) -> ResponseTemplate {
    ResponseTemplate::new(200).set_body_string(format!(
        r#"{{"is_final":true,"type":"FINAL_TRANSCRIPTION","text":"{text}","speech":{{"confidence":0.9,"tokens":[]}}}}"#
    ))
}

struct Setup {
    dir: tempfile::TempDir,
    request: RunRequest,
}

/// A request for one recording that Wit at `server` transcribes into `out/`.
fn setup(server: &MockServer) -> Setup {
    let dir = tempfile::tempdir().unwrap();
    let recording = dir.path().join("lecture.wav");
    write_wav(&recording);
    let request = RunRequest {
        inputs: vec![recording.display().to_string()],
        transcriber: "wit".into(),
        language: Some("ar".into()),
        output_dir: Some(dir.path().join("out")),
        formats: vec!["txt".into(), "srt".into()],
        advanced: Advanced {
            vad: Some("none".into()),
            max_chunk: Some(1.0),
            pad: Some(0.0),
            resend_gaps: Some(0.0),
            wit_attempts: Some(1),
            wit_api_url: Some(server.uri()),
            ..Advanced::default()
        },
        ..RunRequest::default()
    };
    Setup { dir, request }
}

/// Runs the request, returning the events and the report.
async fn run(request: &RunRequest, cancel: &Notify) -> (Vec<RunEvent>, RunReport) {
    let _turn = ONE_RUN_AT_A_TIME.lock().await;
    let events = Arc::new(Mutex::new(Vec::new()));
    let sink: Sink = {
        let events = Arc::clone(&events);
        Arc::new(move |event| events.lock().unwrap().push(event))
    };
    let context = Context {
        tokens: Tokens::Given(TOKEN),
        ..Context::NONE
    };
    let report = run::execute(request, context, sink, cancel).await;
    let events = events.lock().unwrap().clone();
    (events, report)
}

fn kinds(events: &[RunEvent]) -> Vec<String> {
    events
        .iter()
        .filter(|event| !matches!(event, RunEvent::Log { .. } | RunEvent::Decoded { .. }))
        .map(|event| {
            serde_json::to_value(event).unwrap()["type"]
                .as_str()
                .unwrap()
                .to_owned()
        })
        .collect()
}

#[tokio::test]
async fn transcribes_a_file_and_streams_its_progress() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .and(path("/dictation"))
        .and(header("authorization", format!("Bearer {TOKEN}").as_str()))
        .respond_with(transcription("مرحبا بالعالم"))
        .expect(1)
        .mount(&server)
        .await;
    let Setup { dir, request } = setup(&server);

    let (events, report) = run(&request, &Notify::new()).await;

    assert_eq!(
        kinds(&events),
        [
            "inputResolving",
            "inputResolved",
            "itemStarted",
            "decodeStarted",
            "chunkQueued",
            "segmented",
            "chunkRecognized",
            "itemFinished",
        ]
    );
    assert_eq!(
        (report.transcribed, report.skipped, report.failed),
        (1, 0, 0)
    );
    assert_eq!(report.exit_code, 0, "{:?}", report.error);
    let [result] = report.items.as_slice() else {
        panic!("{report:?}")
    };
    let ItemOutcome::Transcribed { segments, outputs } = &result.outcome else {
        panic!("{result:?}")
    };
    assert_eq!(*segments, 1);
    assert_eq!(outputs.len(), 2);
    let text = std::fs::read_to_string(dir.path().join("out/lecture.txt")).unwrap();
    assert!(text.contains("مرحبا بالعالم"), "{text}");
    assert!(
        events
            .iter()
            .any(|event| matches!(event, RunEvent::Log { .. })),
        "the library's logs reach the log pane"
    );
}

#[tokio::test]
async fn never_reports_the_tokens() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .respond_with(ResponseTemplate::new(401).set_body_string(r#"{"error":"Bad token"}"#))
        .mount(&server)
        .await;
    let Setup {
        mut request,
        dir: _dir,
    } = setup(&server);
    request.verbose = 2;

    let (events, report) = run(&request, &Notify::new()).await;

    let everything = format!(
        "{}{}",
        serde_json::to_string(&events).unwrap(),
        serde_json::to_string(&report).unwrap()
    );
    assert!(
        events
            .iter()
            .any(|event| matches!(event, RunEvent::Log { .. })),
        "the most verbose logs were captured"
    );
    assert!(!everything.contains(TOKEN), "{everything}");
}

#[tokio::test]
async fn a_rejected_token_fails_the_item_and_exits_with_3() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .respond_with(ResponseTemplate::new(401).set_body_string(r#"{"error":"Bad token"}"#))
        .mount(&server)
        .await;
    let Setup { dir, request } = setup(&server);

    let (events, report) = run(&request, &Notify::new()).await;

    assert_eq!(report.exit_code, 3, "{:?}", report.error);
    assert_eq!((report.transcribed, report.failed), (0, 1));
    assert!(kinds(&events).contains(&"itemFailed".to_owned()));
    assert!(!dir.path().join("out/lecture.txt").exists());
}

#[tokio::test]
async fn invalid_options_exit_with_2_in_the_clis_words_before_anything_runs() {
    let server = MockServer::start().await;
    let Setup {
        mut request,
        dir: _dir,
    } = setup(&server);
    request.advanced.max_chunk = Some(0.0);

    let (events, report) = run(&request, &Notify::new()).await;

    assert_eq!(report.exit_code, 2);
    assert!(
        report.error.as_deref().unwrap().contains("--max-chunk"),
        "{:?}",
        report.error
    );
    assert!(kinds(&events).is_empty(), "{events:?}");
    assert!(server.received_requests().await.unwrap().is_empty());
}

#[tokio::test]
async fn a_missing_ffmpeg_exits_with_1_and_names_the_fix() {
    let server = MockServer::start().await;
    let Setup {
        mut request,
        dir: _dir,
    } = setup(&server);
    request.advanced.ffmpeg = Some("no-such-ffmpeg".into());

    let (_, report) = run(&request, &Notify::new()).await;

    assert_eq!(report.exit_code, 1);
    let error = report.error.unwrap();
    assert!(
        error.contains("no-such-ffmpeg") && error.contains("--ffmpeg"),
        "{error}"
    );
}

#[tokio::test]
async fn stopping_a_run_exits_with_130() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .respond_with(transcription("late").set_delay(Duration::from_secs(30)))
        .mount(&server)
        .await;
    let Setup { request, dir: _dir } = setup(&server);
    let cancel = Arc::new(Notify::new());
    let stop = Arc::clone(&cancel);
    tokio::spawn(async move {
        // Once Wit has been asked, the run is waiting for its answer.
        tokio::time::sleep(Duration::from_secs(3)).await;
        stop.notify_one();
    });

    let started = std::time::Instant::now();
    let (_, report) = run(&request, &cancel).await;

    assert_eq!(report.exit_code, 130);
    assert!(started.elapsed() < Duration::from_secs(20));
}
