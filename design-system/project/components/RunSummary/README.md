# RunSummary

The end-of-run line: counts of transcribed, skipped and failed items and the exit status.

The consumer provides `transcribed`, `skipped`, `failed` (zero counts are hidden except transcribed), `exitCode` and optional `labels` and `exitText` for translation. Exit codes follow the CLI:

| Code | Tone | Meaning |
| --- | --- | --- |
| 0 | success | Success |
| 1 | danger | Setup, filesystem or other runtime error |
| 2 | danger | Invalid arguments |
| 3 | warning | Finished, but some inputs or items failed |
| 130 | neutral | Interrupted with Ctrl-C |

- Do: show it at the end of a run, once, above the transcripts.
- Do: keep the number in `status` type and the word beside it; the colour is only a second cue.
