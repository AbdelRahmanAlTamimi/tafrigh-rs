# Steps

Numbered seals joined by a gold line, each label under its seal.

The consumer provides `steps` (labels), `current` (0-based index of the active step) and `failed` to mark the current step failed. Earlier steps show a check on `green-soft`, the current step a filled `green` seal, later steps a gold ring. The line runs along the text direction, so it mirrors in RTL.

- Do: keep it to three or four steps; the source uses Upload, Transcribe, Download.
- Do: give the list an accessible `label`.
- Don't: make steps clickable; they report progress, they do not navigate.
