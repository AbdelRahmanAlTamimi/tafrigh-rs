# ChoiceCards

A radio group shown as cards: pick one backend, device or output layout.

The consumer provides `legend`, `name`, `options` (`{value, title, description, icon, badge, disabled}`), `value` or `defaultValue`, and `onChange(value)`. The chosen card gets a `green` border, `green-soft` fill and a check; the native radios stay in the page, so arrow keys and screen readers work. `badge` carries the matching CLI flag in monospace.

- Do: use it for Tafrigh's one required choice, `--transcriber`; the run never switches backend on its own, so make the person pick.
- Don't: preselect a backend the person has not set up (Wit without a token).
- Don't: use more than four cards.
