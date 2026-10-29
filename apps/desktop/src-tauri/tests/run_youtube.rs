//! A real captions run for a video, through the app's run service, with the bundled JavaScript
//! runtime.
//!
//! Skipped unless `TAFRIGH_TEST_YT_DLP` names a yt-dlp program, because it needs the network.

use std::sync::{Arc, Mutex};

use tafrigh_desktop_lib::args::{Context, Tokens};
use tafrigh_desktop_lib::dto::{Advanced, ItemOutcome, RunEvent, RunRequest};
use tafrigh_desktop_lib::run::{self, Sink};
use tokio::sync::Notify;

#[tokio::test]
async fn fetches_captions_with_the_bundled_javascript_runtime() {
    let Some(yt_dlp) = std::env::var_os("TAFRIGH_TEST_YT_DLP") else {
        eprintln!("skipped: set TAFRIGH_TEST_YT_DLP to run this test");
        return;
    };
    // The program `pnpm fetch-quickjs` saved for this machine.
    let qjs = std::fs::read_dir(concat!(env!("CARGO_MANIFEST_DIR"), "/binaries"))
        .unwrap()
        .map(|entry| entry.unwrap().path())
        .find(|path| {
            path.file_name()
                .unwrap()
                .to_string_lossy()
                .starts_with("tafrigh-qjs-")
        })
        .expect("run `pnpm fetch-quickjs` first");
    let out = tempfile::tempdir().unwrap();
    let request = RunRequest {
        inputs: vec!["https://www.youtube.com/watch?v=jNQXAC9IVRw".to_owned()],
        transcriber: "youtube".into(),
        language: Some("en".into()),
        output_dir: Some(out.path().to_owned()),
        formats: vec!["srt".into(), "txt".into()],
        advanced: Advanced {
            yt_dlp: Some(yt_dlp.into()),
            ..Advanced::default()
        },
        ..RunRequest::default()
    };
    let events = Arc::new(Mutex::new(Vec::new()));
    let sink: Sink = {
        let events = Arc::clone(&events);
        Arc::new(move |event| events.lock().unwrap().push(event))
    };
    let context = Context {
        tokens: Tokens::None,
        js_runtime: Some(&qjs),
    };

    let report = run::execute(&request, context, sink, &Notify::new()).await;

    assert_eq!(report.exit_code, 0, "{:?} {:?}", report.error, report.items);
    let [result] = report.items.as_slice() else {
        panic!("{report:?}")
    };
    assert!(
        matches!(result.outcome, ItemOutcome::Transcribed { .. }),
        "{result:?}"
    );
    let events = events.lock().unwrap();
    assert!(
        events
            .iter()
            .any(|e| matches!(e, RunEvent::FetchingCaptions { .. }))
    );
    let text = std::fs::read_to_string(out.path().join("jNQXAC9IVRw.txt")).unwrap();
    assert_ne!(text.trim(), "");
    eprintln!("captions: {text}");
}
