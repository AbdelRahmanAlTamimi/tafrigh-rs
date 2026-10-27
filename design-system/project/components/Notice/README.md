# Notice

A bordered message on a tinted fill: warning by default, plus danger, info and success.

The consumer provides `children` (one or two short paragraphs, links allowed), an optional `title`, and `tone` (`warning` | `danger` | `info` | `success`). The icon follows the tone; `danger` gets `role="alert"`.

- Do: say what happened, then what the person can do ("Please try again in a few minutes").
- Do: use `warning` for things the person must act on, `info` for tips, `success` for confirmations that need a sentence.
- Don't: stack more than two notices; use the inline `.tf-error` line for a field's own error.
