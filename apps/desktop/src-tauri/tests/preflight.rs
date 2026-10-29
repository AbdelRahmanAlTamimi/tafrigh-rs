//! Which programs a request needs, and how a missing one is reported.

use tafrigh_desktop_lib::dto::{Advanced, RunRequest};
use tafrigh_desktop_lib::preflight::{Status, check};

fn request(transcriber: &str, inputs: &[&str]) -> RunRequest {
    RunRequest {
        transcriber: transcriber.into(),
        inputs: inputs.iter().map(|input| (*input).to_owned()).collect(),
        ..RunRequest::default()
    }
}

fn tools(checks: &[tafrigh_desktop_lib::preflight::ToolCheck]) -> Vec<&str> {
    checks.iter().map(|check| check.tool).collect()
}

#[tokio::test]
async fn audio_backends_need_ffmpeg_and_files_need_nothing_else() {
    let checks = check(&request("wit", &["lecture.mp3"])).await;
    assert_eq!(tools(&checks), ["ffmpeg", "ffprobe"]);
    let checks = check(&request("cohere", &["lecture.mp3"])).await;
    assert_eq!(tools(&checks), ["ffmpeg", "ffprobe"]);
}

#[tokio::test]
async fn links_and_captions_need_yt_dlp_and_the_bundled_runtime_but_captions_need_no_ffmpeg() {
    let checks = check(&request("wit", &["https://youtu.be/abc"])).await;
    assert_eq!(tools(&checks), ["ffmpeg", "ffprobe", "yt-dlp", "qjs"]);
    let checks = check(&request("youtube", &["https://youtu.be/abc"])).await;
    assert_eq!(tools(&checks), ["yt-dlp", "qjs"]);
}

#[tokio::test]
async fn nothing_is_checked_before_a_backend_is_chosen() {
    let checks = check(&request("", &["lecture.mp3"])).await;
    assert_eq!(tools(&checks), Vec::<&str>::new());
}

#[tokio::test]
async fn a_missing_program_is_reported_as_not_found_with_what_was_tried() {
    let mut request = request("wit", &["lecture.mp3"]);
    request.advanced = Advanced {
        ffmpeg: Some("no-such-ffmpeg".into()),
        ..Advanced::default()
    };
    let checks = check(&request).await;
    assert_eq!(checks[0].status, Status::NotFound);
    assert_eq!(checks[0].program, "no-such-ffmpeg");
}
