# RunItem

One item of a run (a file, a folder entry or a video), with its position, state line and chunk bar, as the terminal shows it.

Render inside `<ul className="tf-runlist" role="list">`. The consumer provides `title` (long names truncate; the full name is the tooltip), `position` and `total` (`[2/5]`, always left-to-right), `state` and, per state:

- `resolving`, `downloading`, `fetching`: a `Spinner` and a `message` ("· downloading").
- `decoding`: `percent` and `message`; the bar appears once a percentage is known.
- `transcribing`: `chunks` (`{done, total}`) and `chunksLabel`; the bar and the "12/30 chunks" line.
- `done` (success icon, `message` such as "112 segments"), `skipped` (skip icon, "Outputs exist"), `failed` (failed icon, `danger` text, the error chain in `message`), `queued` (waiting).

`elapsed` is a monospace clock (`00:01:48`). This mirrors the CLI's `[position/total] name ━━ pos/len chunks · message [elapsed]` line and its ✓ ↷ ✗ result lines.

- Do: keep failed rows on screen with the reason; the run continues with the next item.
- Don't: show a percentage you do not have; use a spinner.
