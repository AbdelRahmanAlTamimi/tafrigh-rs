# Field

A labelled control with a hint and an inline error.

The consumer provides `label`, `hint`, `error`, `as` (`input` default | `select` | `textarea`; select options go in `children`), `mono` for tokens, paths and arguments (monospace, always left-to-right), and any native attribute. Inputs have a `line-strong` border (3:1 on paper and surface), `radius-control`, a minimum height of 2.75rem and the green focus ring. Hint and error are linked with `aria-describedby`.

- Do: put the label above the control and the hint below, in `muted`.
- Do: write errors as a sentence that says how to fix it, with the failed icon.
- Don't: use placeholder text as the label.
