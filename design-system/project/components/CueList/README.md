# CueList

The transcript as SRT cues, each like a line of a printed page under its number and time range.

The consumer provides `cues` (`{start, end, text}` with SRT timestamps such as `00:01:02,500`), a `title`, `maxHeight` and `emptyLabel` for a cue with no text. Numbers are gold (`gold-text`), times are monospace and always left-to-right, and the text is set in `cue-text` (Kitab).

- Do: keep the list on `paper` inside a card, so it reads like a page.
- Do: set Arabic transcripts only in `transcript`; do not substitute the display font.
- Don't: reflow, trim or normalise the recognised text.
