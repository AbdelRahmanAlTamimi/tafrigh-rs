# FormatChips

Toggle pills for the output formats, in monospace: `txt`, `srt`, `vtt`, `csv`, `tsv`, `json` and the word-level `words-*` set.

The consumer provides `legend`, `options` (strings or `{value, label}`), `value` or `defaultValue` (an array), `onChange(values)` and an optional `hint`. A chosen chip shows a check, a `green` border and `green-soft` fill. Values map one-to-one to `-f/--format` (joined with commas).

- Do: show format names exactly as the CLI spells them; they are file extensions.
- Do: treat "all" as a separate shortcut, not a chip.
- Don't: use chips for settings that are not a set of independent values.
