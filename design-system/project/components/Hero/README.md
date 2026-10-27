# Hero

A centred title block with the gold ornament under its lead; `variant="tool"` makes the compact tool title with a crumb.

The consumer provides `title` (the one `h1`), `lead` (muted, at most 48ch), optional `highlights` (`{icon, label}`, three at most, gold 24px icons), and for the tool variant `crumb` and `crumbHref` ("All tools"). Pass `ornament={false}` to drop the ornament.

- Do: one hero or tool title per screen.
- Don't: add buttons inside the hero; actions belong in the card below it.
