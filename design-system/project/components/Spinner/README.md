# Spinner

A small ring for work with no known length, such as resolving an input, downloading audio or fetching captions.

Sized `1em`, so it takes the text size beside it. The consumer provides a `label` only when no text sits next to it. It stops turning under `prefers-reduced-motion`.

- Do: pair it with a sentence naming what is happening ("Resolving …", "· downloading").
- Don't: use it once a length is known; switch to `ProgressBar`.
