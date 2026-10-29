//! A real Cohere run through the app's run service, with the repository's Arabic sample.
//!
//! Skipped unless `TAFRIGH_TEST_COHERE_MODEL_DIR` names a folder for models. The smallest
//! variant, `q4_k_m` (1.56 GB), is downloaded there on the first run, which also checks the
//! download events; later runs reuse it.

#![cfg(feature = "cohere")]

use std::sync::{Arc, Mutex};

use tafrigh_desktop_lib::args::Context;
use tafrigh_desktop_lib::dto::{Advanced, ItemOutcome, RunEvent, RunRequest};
use tafrigh_desktop_lib::run::{self, Sink};
use tokio::sync::Notify;

#[tokio::test]
async fn transcribes_the_arabic_sample_with_cohere() {
    let Some(models) = std::env::var_os("TAFRIGH_TEST_COHERE_MODEL_DIR") else {
        eprintln!("skipped: set TAFRIGH_TEST_COHERE_MODEL_DIR to run this test");
        return;
    };
    let sample = concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../../../crates/tafrigh-cohere/tests/fixtures/sample1.wav"
    );
    let out = tempfile::tempdir().unwrap();
    let request = RunRequest {
        inputs: vec![sample.to_owned()],
        transcriber: "cohere".into(),
        output_dir: Some(out.path().to_owned()),
        formats: vec!["txt".into(), "srt".into()],
        advanced: Advanced {
            model: Some("q4_k_m".into()),
            model_dir: Some(models.into()),
            ..Advanced::default()
        },
        ..RunRequest::default()
    };
    let events = Arc::new(Mutex::new(Vec::new()));
    let sink: Sink = {
        let events = Arc::clone(&events);
        Arc::new(move |event| events.lock().unwrap().push(event))
    };

    let report = run::execute(&request, Context::NONE, sink, &Notify::new()).await;

    assert_eq!(report.exit_code, 0, "{:?} {:?}", report.error, report.items);
    let [result] = report.items.as_slice() else {
        panic!("{report:?}")
    };
    let ItemOutcome::Transcribed { segments, .. } = &result.outcome else {
        panic!("{result:?}")
    };
    assert!(*segments > 0);
    let text = std::fs::read_to_string(out.path().join("sample1.txt")).unwrap();
    assert!(
        text.chars().any(|c| ('\u{0600}'..='\u{06FF}').contains(&c)),
        "expected Arabic text, got {text:?}"
    );
    let events = events.lock().unwrap();
    let downloads: Vec<_> = events
        .iter()
        .filter_map(|event| match event {
            RunEvent::ModelDownload { downloaded, total } => Some((*downloaded, *total)),
            _ => None,
        })
        .collect();
    // A cached model reports no download; a fresh one ends at its full size.
    if let Some(&(downloaded, total)) = downloads.last() {
        assert_eq!(downloaded, total);
    }
    eprintln!("{} download events; transcript: {text}", downloads.len());
}
