# Card

The raised panel that holds a form or a job: `surface` fill, `line` border, `radius`, one soft `shadow`.

The consumer provides `children` and may pass `as` (default `div`) and `compact` (padding `space-5` instead of `space-8`). Children are laid out in a column with a gap.

- Do: use one card per task (the setup form, the job, the result); never nest cards.
- Do: let paper show around it; a card sits on `paper`.
- Don't: add a coloured edge or a second shadow.
