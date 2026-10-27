# Button

A pill-shaped action: one green primary per screen, any number of quiet secondary buttons.

The consumer provides the label (and optionally `icon` before it, or `iconEnd` after it; `forward` mirrors itself in RTL), `variant` (`primary` | `secondary`, default `secondary`), `size="sm"`, `block`, `href` (renders an `<a>`), and the usual button attributes.

- Do: use `primary` for the single action that moves the run forward (Start transcription), and `secondary` for downloads, copy and "Transcribe another file".
- Do: keep labels sentence case and verb-first, as in "Start transcription" and "Download subtitles (.srt)".
- Don't: put two primaries on one screen, or use a button as a navigation link without `href`.
- The disabled primary turns `faint` and shows a progress cursor; pair it with a progress message, never leave it silent.
