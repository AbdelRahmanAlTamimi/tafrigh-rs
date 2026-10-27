# ProgressBar

A thin pill-shaped bar with an optional label line.

The consumer provides `value` and `max` (default 100), a `label` (also the accessible name) and `meta` for the right-hand figure ("42%", "12/30"). `tone="danger"` fills with `danger` for a stopped run. Leave `value` out for an indeterminate bar and show a `Spinner` beside the label.

- Do: show the figure as text too; the bar alone is not a number.
- Do: use `tabular-nums` figures (the component does) so they do not jitter.
- Don't: animate the fill; it only grows with real progress.
