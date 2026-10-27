# Switch

An on/off option with a label and an optional hint.

A native checkbox (`role="switch"`) sits under a pill track: off is a `well` track with a `faint` thumb on a `line-strong` border, on is a `green` track with an `on-green` thumb that slides toward the end of the line (mirrored in RTL). The consumer provides `label`, `hint`, `checked` or `defaultChecked`, `onChange(checked)` and `disabled`.

- Do: use it for options that take effect on the next run (recursive, skip existing, words, merge).
- Don't: use it for a choice between more than two things; use `ChoiceCards` or `Field as="select"`.
