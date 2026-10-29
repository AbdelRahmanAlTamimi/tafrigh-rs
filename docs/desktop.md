# Desktop app

The desktop app in [`apps/desktop`](../apps/desktop) is a graphical front end for the same pipeline the `tafrigh` command runs. It sets up a run, shows its progress like the terminal does, and shows the transcripts. It does not transcribe by itself.

## What it needs

- ffmpeg for Wit and Cohere, and yt-dlp for links and YouTube captions, installed as for the command ([installation](../README.md#install)). The app checks them before a run and says what is missing. Each program's path can be set under **Advanced options**.
- Nothing for YouTube's JavaScript: the app bundles the `qjs` program of [QuickJS-ng](https://github.com/quickjs-ng/quickjs), installed beside the app as `tafrigh-qjs`, and points yt-dlp at it with `--js-runtimes`. Your own `--yt-dlp-args` come after it and can change that. yt-dlp must include its `yt-dlp-ejs` scripts, as the official release binaries do (a `pip install yt-dlp` needs `yt-dlp[default]`).
- A system keychain for Wit tokens: macOS Keychain, Windows Credential Manager, or a Secret Service such as GNOME Keyring or KWallet on Linux. There is no other place the tokens are kept.

## How it works

The setup form becomes the command line `tafrigh transcribe …` and is parsed by the `tafrigh-cli` library, the same code the command runs. Options, defaults and error messages are therefore the CLI's, and the command shown in the app is exactly what runs. Wit tokens show as `$TAFRIGH_WIT_TOKENS`; the real ones are passed in memory and are not logged.

Progress reaches the window as events, one for each of the library's own: an input resolving, an item starting, a chunk recognized, a model downloading, a log line. **Stop** ends the run as Ctrl-C ends the command. A run ends with the same exit status as the command: 0, 1, 2, 3 or 130.

Non-secret settings (the last backend, formats, output folder, language and theme) are saved with Tauri's store plugin in the app's data folder.

## Develop

```sh
mise install
cd apps/desktop
pnpm install
pnpm fetch-quickjs
cargo tauri dev
```

On Linux, install Tauri's system libraries first ([prerequisites](https://v2.tauri.app/start/prerequisites/)). Cohere is built in by default and needs CMake and a C++ compiler; `--no-default-features` leaves it out, and `--features cuda` adds NVIDIA GPUs.

`apps/desktop` is its own Cargo workspace, so the root checks do not include it. Run its own:

```sh
cd apps/desktop
pnpm typecheck
pnpm test
cd src-tauri
cargo fmt --check
cargo clippy --all-targets --locked -- -D warnings
cargo test --locked
```

The tests run the app's run service headlessly against a mock Wit server and need ffmpeg. A real Cohere run is skipped unless `TAFRIGH_TEST_COHERE_MODEL_DIR` names a folder for models (the smallest variant, 1.56 GB, is downloaded there).

`pnpm dev` also works in an ordinary browser, with sample data standing in for the app (`src/devMock.ts`). Open it with `?preflight=missing` to see a missing program reported.

## Strings

All text is in `src/i18n`, in Arabic (the default) and English. [`ARABIC-REVIEW.md`](../apps/desktop/ARABIC-REVIEW.md) lists every Arabic string and marks the new ones; regenerate it with `node --experimental-strip-types scripts/arabic-review.mjs > ARABIC-REVIEW.md` from `apps/desktop`.
