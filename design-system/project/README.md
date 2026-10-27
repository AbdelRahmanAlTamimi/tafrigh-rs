Tafrigh (تفريغ) is the visual and verbal language for a graphical interface to the `tafrigh` command-line tool, which transcribes audio and video with Wit.ai or Cohere, or fetches existing YouTube captions. It inherits the look of the iEasyBooks site arabi.tools: warm paper, one green, a gold accent, Arabic display headings and a single book-like column. Use it for any screen that sets up a run, shows its progress, or reads a transcript.

Load `tokens.css` and `components/bundle.css`, then React 18 and `components/bundle.js`; components live on `window.Tafrigh`. Arabic is the default language and the page direction follows it, so every layout uses logical properties and `dir` is set on the root.

## Content fundamentals

- Speak plainly, in the second person, in short sentences: "Choose an audio file, or drop it here." "Keep this page open until the transcription is done. Closing it cancels it." No exclamation marks, no jokes, no emoji.
- Name things the way the tool does. The three backends are Wit.ai, Cohere Transcribe Arabic and YouTube captions; the flags are `--transcriber`, `-r`, `-f`, `--skip-existing`. Show flags and formats in monospace exactly as the CLI spells them.
- Errors say what happened, then what to do: "The queue is full right now. Please try again in a few minutes." Quote the tool's own error text (the error chain) after a short lead-in; never paraphrase it.
- Sentence case everywhere: "Start transcription", "Download subtitles (.srt)", "Transcribe another file". Product and file names keep their own casing (Wit.ai, MP3, M4A, SRT, ffmpeg, yt-dlp).
- Arabic copy is the first draft, not a translation: "ابدأ التفريغ", "اكتمل التفريغ.", "تنزيل الترجمة (SRT)", "تفريغ ملف آخر". Percentages in Arabic use Arabic-Indic digits and ٪ ("٤٢٪"); Latin technical strings (flags, file names, timestamps) stay Latin and left-to-right.
- Status is a word plus an icon, never a color alone. The terminal's ✓ ✗ ↷ become the `done`, `failed` and `skip` icons beside "transcribed", "failed" and "skipped".

## Visual foundations

**Color.** The page is `paper`; raised panels, inputs and pills are `surface`; recessed fields (progress track, footer, log, command) are `well`. Text is `text`, then `muted` for descriptions and hints. `green` is the brand and the one primary action per screen, with `green-strong` on hover, `green-soft` for tints and selected states, and `on-green` for text on a green fill (never literal white: the dark theme needs dark ink). `gold` is the accent for borders, ornaments and icons; set gold text in `gold-text`. State colors are `danger`/`danger-soft`, `warning`/`warning-soft` and `success` (an alias of `green`). Keyboard focus is `focus`: a solid 2px outline offset 2px.

**Themes.** `light` is arabi.tools' own palette. `dark` is an addition derived for desktop and terminal-adjacent use: same hues, lightened accents, dark ink on filled green. Every text pair named in a token's note holds 4.5:1 in both themes, with two exceptions inherited from the source's light theme: `faint` is 4.48:1 on `paper` and 4.14:1 on `well` (use `muted` for small text there), and `gold` is 3.3:1 on `paper` (marks and borders only).

**Type.** Four families, chosen by script: `body` (Gilroy for Latin, Noto Naskh Arabic UI for Arabic), `display` (Gilroy for Latin headings, Thmanyah Serif Display for Arabic headings), `transcript` (Kitab, for Arabic transcript text only) and `mono` (system monospace). Headings are weight 500 (Thmanyah has one weight); Latin headings take `-0.02em` letter-spacing and line-height 1.15, Arabic headings none and 1.4, because Arabic letters must stay joined. Arabic body text is 6.25% larger with line-height 1.75: set `html:lang(ar) { font-size: 106.25% }`. Set transcripts in `cue-text`; set timestamps in `badge` with tabular numerals.

**Spacing, layout.** Rem steps of 0.25rem (`space-1` to `space-20`). One column, `container` (48rem) wide, 1.25rem from the edge on phones and 2rem from 40rem. Cards are 2rem inside; the page has 4.5rem of air above a hero and 5rem below a workspace. Below 40rem: smaller titles, single-column rows, full-width actions.

**Shape, borders, shadow.** Soft and generous: `radius` 1.25rem on cards, `radius-panel` 1rem on the dropzone and cue list, `radius-control` 0.75rem on notices and inputs, `radius-pill` on every button, chip and bar, `radius-footer` on the footer's top corners. Borders do most of the separating (`line` around cards, `line-soft` between rows, `line-strong` around form controls); the one `shadow` lifts cards only. No gradients, no colored left-border cards, no illustrations.

**Motion.** None by default: hover and state changes are instant, progress only grows with real progress. The one exception is the `Spinner`, for work with no known length, which stops under `prefers-reduced-motion`.

**States.** Hover on a pill or tool row turns its border `gold` or `green`; a hovered dropzone fills `green-soft`; disabled primary turns `faint` with a progress cursor; disabled inputs sit on `well`. Selected choice cards and chips: `green` border, `green-soft` fill, a check.

**Imagery and ornament.** There is no photography. The only decoration is the gold rule with a diamond and two dots (`Ornament`) closing a title, echoed on the cover. Tafrigh has no logo: set its name in `brand` type and do not draw one. The arabi.tools mark in `assets/Logos` belongs to the sister site; use it only to credit the initiative.

## Iconography

Icons are inline SVG in `currentColor`: Heroicons (outline 24 at stroke 1.5, solid 20, micro 16) and Lucide at stroke 1.75 (the social links and this system's additions). Use state icons with their colors: `done` green, `failed` danger, `warning` warning, `waiting` and `skip` muted. `forward` points the way the text runs (mirror it in RTL). No emoji, no unicode glyphs as icons. Use `Icon` in code and `assets/Icons` for exports (single-ink `#2b2119`).

## From the CLI to the interface

| In the CLI | In the UI | Built from |
| --- | --- | --- |
| Inputs: files, folders, URLs | `Dropzone`, link `Field` (mono) | `-r` → `Switch` |
| `--transcriber wit\|cohere\|youtube` (required) | `ChoiceCards`, no default the person has not set up | `cloud`, `cpu`, `captions` icons |
| `-w` tokens, `--language`, `--model`, `--device` | `Field` (`mono` for tokens and paths, `select` for choices) | conditional on the transcriber |
| `-f txt,srt,…`, `--words` | `FormatChips`, `Switch` | |
| `-o`, `--skip-existing`, `--output-mode` | `Field`, `Switch`, `ChoiceCards` | |
| the command being built | `CommandPreview`, always in sync, tokens shown as `$TAFRIGH_WIT_TOKENS` | |
| spinner "Resolving …" | `RunItem` `resolving` | `Spinner` |
| `[2/5] name ━━ 12/30 chunks · decoded 42% [00:01:48]` | `RunItem` `decoding`, `transcribing` | `ProgressBar`, `badge` |
| `✓ id · 112 segments`, `↷ id (outputs exist)`, `✗ id: error` | `RunItem` `done`, `skipped`, `failed` | `done`, `skip`, `failed` icons |
| "3 transcribed, 1 skipped, 1 failed" and exit codes 0, 1, 2, 3, 130 | `RunSummary` | `Badge` tones |
| `-v`, `-vv` logging | `LogPane`, collapsed by default | `command` style |
| the written `.srt`, `.txt` | `CueList`, download `Button`s | `cue-text`, Kitab |

A run moves through three `Steps`: set up, run, download. One primary `Button` per screen: "Start transcription" while setting up, none while running, "Transcribe another file" when done. See `NewRunScreen`, `RunScreen` and `ResultScreen` for the three screens composed from these parts.

## Beyond arabi.tools

arabi.tools has one tool and no forms beyond a file input, so these are additions, each for a CLI concept the site never needed: the `dark` theme; the tokens `line-strong` (3:1 control borders), `gold-text` (4.5:1 gold), `on-green`, `success`, `success-soft` and `focus`; the type styles `caption` and `command`; the components `Field`, `Switch`, `ChoiceCards`, `FormatChips`, `RunItem`, `RunSummary`, `LogPane`, `CommandPreview`, `Spinner` and the `bare` and `variant="tool"` options of `JobStatus` and `Hero`; and the Lucide icons `skip`, `folder`, `link`, `terminal`, `copy`, `play`, `sliders`, `cpu`, `cloud`, `captions`. Everything else is the site's own, at its own values.
