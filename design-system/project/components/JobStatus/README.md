# JobStatus

The card that says where a transcription is: waiting, running, done or failed.

The consumer provides `state` (`waiting` | `running` | `done` | `failed`), `status` (the sentence, set in `status` type), `percent` (0–100, running and waiting only; `percentLabel` for localised digits), `keepOpen` (the warning line), `children` (the result, downloads or retry) and `bare` (drop the card chrome when it already sits inside a Card, so cards never nest).

- Do: tell the person what the state means in a full sentence, not "Running".
- Do: keep 100% for the finished job; cap a running estimate at 99%.
- Do: show the failed state with the failed icon and `danger` text, never color alone.
