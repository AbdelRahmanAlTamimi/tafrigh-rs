# ToolRow

A row of the tool list, which reads like a table of contents: green tool name, one-line description, format pair and a pill action.

Render rows as `<li>` inside `<ul className="tf-tools" role="list">`. The consumer provides `name`, `description`, `from` and `to` (the input and output formats), `action` and `href`. The whole row is the link; hovering tints it and turns the pill's border green. Below 40rem the action drops under the text.

- Do: use it for choosing between tools or run types on a home screen.
- Don't: add icons or illustrations per row; the format pair is the picture.
