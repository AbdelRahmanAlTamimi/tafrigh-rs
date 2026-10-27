# Badge

A short fact: a file-format pair in monospace, or a status word with an icon in a soft pill.

Without `tone` it is the source's mono badge (`badge` style, `muted`): "MP3 · M4A", "SRT". With `tone` (`success` | `warning` | `danger` | `neutral`) it is a status pill on the matching `-soft` fill; `icon` overrides the default icon (check, warning, failed, none).

- Do: pair every tone with its word and icon; success and danger never differ by hue alone.
- Do: use `neutral` with `skip` for a skipped item.
- Don't: use a badge as a button or as decoration.
