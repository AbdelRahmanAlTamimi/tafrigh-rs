# CommandPreview

The equivalent shell command for the current settings, so the UI teaches the CLI and stays honest about it.

The consumer provides `command` (a string; the program name is bold, `-x` and `--flags` are green, everything else is plain), and `copyLabel` / `copiedLabel` to show the copy button. Quote values that contain spaces. It is always left-to-right in a `well` block.

- Do: rebuild it on every change in the form, and never put a secret token in it; show `$TAFRIGH_WIT_TOKENS` instead.
- Don't: let it differ from what the run executes.
