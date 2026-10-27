# LogPane

Tracing lines (`-v`, `-vv`) in a recessed monospace pane, always left-to-right.

The consumer provides `lines` (`{time, level, text}`; level `info` | `warn` | `error` | `debug`), an accessible `label` and `height` (default max 16rem; it scrolls and takes focus). Levels are coloured and always written out (INFO, WARN, ERROR, DEBUG).

- Do: show it collapsed by default and open it for `-v`; logs are for diagnosis, not the main view.
- Don't: translate log text; it is the CLI's output.
