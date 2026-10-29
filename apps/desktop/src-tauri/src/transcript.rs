//! Reads a written transcript back for the results screen.

use std::path::{Path, PathBuf};

use serde::Serialize;
use tafrigh::Segment;

/// One subtitle cue, with its timestamps as written.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Cue {
    /// Start, such as `00:00:02,250`.
    pub start: String,
    /// End.
    pub end: String,
    /// The cue's text.
    pub text: String,
}

/// A transcript to show: cues when a timed format was written, else the plain lines.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Transcript {
    /// The format it was read from.
    pub format: String,
    /// Timed cues; empty for `txt`.
    pub cues: Vec<Cue>,
    /// Plain lines; empty for timed formats.
    pub lines: Vec<String>,
}

/// Formats that can be shown, best first. Word-level and uncompacted files are other views of
/// the same item, so they are skipped.
const PREFERRED: [&str; 4] = ["srt", "vtt", "json", "txt"];

/// The transcript in the best of `outputs`, or `None` when none of them can be shown (such as
/// a run that wrote only csv or tsv).
pub fn read(outputs: &[PathBuf]) -> Result<Option<Transcript>, String> {
    for format in PREFERRED {
        let Some(path) = outputs.iter().find(|path| is_segment_file(path, format)) else {
            continue;
        };
        let text = std::fs::read_to_string(path)
            .map_err(|error| format!("reading {}: {error}", path.display()))?
            .replace("\r\n", "\n");
        return Ok(Some(match format {
            "txt" => Transcript {
                format: format.to_owned(),
                cues: Vec::new(),
                lines: text.lines().map(str::to_owned).collect(),
            },
            "json" => Transcript {
                format: format.to_owned(),
                cues: from_json(&text).map_err(|error| format!("{}: {error}", path.display()))?,
                lines: Vec::new(),
            },
            _ => Transcript {
                format: format.to_owned(),
                cues: from_subtitles(&text),
                lines: Vec::new(),
            },
        }));
    }
    Ok(None)
}

fn is_segment_file(path: &Path, format: &str) -> bool {
    let name = path
        .file_name()
        .and_then(|name| name.to_str())
        .unwrap_or("");
    name.ends_with(&format!(".{format}"))
        && !name.ends_with(&format!(".words.{format}"))
        && !name.ends_with(&format!(".uncompacted.{format}"))
}

/// SRT and `WebVTT`: blocks separated by blank lines, each with a `start --> end` line.
fn from_subtitles(text: &str) -> Vec<Cue> {
    text.split("\n\n")
        .filter_map(|block| {
            let mut lines = block.lines().skip_while(|line| !line.contains("-->"));
            let (start, end) = lines.next()?.split_once("-->")?;
            Some(Cue {
                start: start.trim().to_owned(),
                // WebVTT may add cue settings after the end time.
                end: end.split_whitespace().next().unwrap_or("").to_owned(),
                text: lines.collect::<Vec<_>>().join("\n"),
            })
        })
        .collect()
}

fn from_json(text: &str) -> Result<Vec<Cue>, serde_json::Error> {
    let segments: Vec<Segment> = serde_json::from_str(text)?;
    Ok(segments
        .iter()
        .map(|segment| Cue {
            start: timestamp(segment.start),
            end: timestamp(segment.end),
            text: segment.text.clone(),
        })
        .collect())
}

/// `01:02:05,457`, as the SRT files write it.
fn timestamp(seconds: f64) -> String {
    let millis = (seconds.max(0.0) * 1000.0).round() as u64;
    format!(
        "{:02}:{:02}:{:02},{:03}",
        millis / 3_600_000,
        millis / 60_000 % 60,
        millis / 1000 % 60,
        millis % 1000
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    fn write(dir: &Path, name: &str, text: &str) -> PathBuf {
        let path = dir.join(name);
        std::fs::write(&path, text).unwrap();
        path
    }

    #[test]
    fn reads_srt_cues_with_multiline_text() {
        let dir = tempfile::tempdir().unwrap();
        let srt = write(
            dir.path(),
            "a.srt",
            "1\n00:00:00,500 --> 00:00:02,250\nمرحبا\nبالعالم\n\n2\n00:00:02,250 --> 00:00:05,100\nثم\n",
        );
        let transcript = read(&[srt]).unwrap().unwrap();
        assert_eq!(transcript.format, "srt");
        assert_eq!(transcript.cues.len(), 2);
        assert_eq!(transcript.cues[0].start, "00:00:00,500");
        assert_eq!(transcript.cues[0].end, "00:00:02,250");
        assert_eq!(transcript.cues[0].text, "مرحبا\nبالعالم");
    }

    #[test]
    fn reads_vtt_cues_and_skips_the_header() {
        let dir = tempfile::tempdir().unwrap();
        let vtt = write(
            dir.path(),
            "a.vtt",
            "WEBVTT\n\n00:01.000 --> 00:02.500 align:start\nhello\n",
        );
        let transcript = read(&[vtt]).unwrap().unwrap();
        assert_eq!(transcript.cues.len(), 1);
        assert_eq!(transcript.cues[0].end, "00:02.500");
    }

    #[test]
    fn reads_json_segments_and_plain_text() {
        let dir = tempfile::tempdir().unwrap();
        let json = write(
            dir.path(),
            "a.json",
            r#"[{"start":3725.4567,"end":3730.0,"text":"hi"}]"#,
        );
        let transcript = read(&[json]).unwrap().unwrap();
        assert_eq!(transcript.cues[0].start, "01:02:05,457");
        let txt = write(dir.path(), "b.txt", "one\ntwo\n");
        let transcript = read(&[txt]).unwrap().unwrap();
        assert_eq!(transcript.lines, ["one", "two"]);
    }

    #[test]
    fn prefers_timed_formats_and_skips_word_level_files() {
        let dir = tempfile::tempdir().unwrap();
        let words = write(
            dir.path(),
            "a.words.srt",
            "1\n00:00:00,000 --> 00:00:00,500\nword\n",
        );
        let txt = write(dir.path(), "a.txt", "plain\n");
        let srt = write(
            dir.path(),
            "a.srt",
            "1\n00:00:00,000 --> 00:00:01,000\ncue\n",
        );
        let transcript = read(&[words.clone(), txt.clone(), srt]).unwrap().unwrap();
        assert_eq!(transcript.format, "srt");
        assert_eq!(transcript.cues[0].text, "cue");
        // Only a word-level file: nothing to show.
        assert_eq!(read(&[words]).unwrap(), None);
        // csv has no preview.
        assert_eq!(read(&[dir.path().join("a.csv")]).unwrap(), None);
    }
}
