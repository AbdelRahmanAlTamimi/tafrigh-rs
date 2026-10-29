# Tafrigh desktop

A desktop app for [tafrigh](../../README.md), built with Tauri v2, React and TypeScript. It is a front end for the `tafrigh` library crates and its look comes from [`design-system/`](../../design-system).

This is its own Cargo workspace: the root workspace's checks, versions and releases don't include it.

## Develop

Install the tools with `mise install` from the repository root, then install the Tauri system libraries for your platform ([prerequisites](https://v2.tauri.app/start/prerequisites/)).

```sh
cd apps/desktop
pnpm install
pnpm fetch-quickjs
cargo tauri dev
```

`pnpm fetch-quickjs` downloads the [QuickJS-ng](THIRD-PARTY-LICENSES.md) `qjs` program the app bundles, so yt-dlp has a JavaScript runtime for YouTube without Deno or Node. Cargo builds need it, so run it once before `cargo build` or `cargo test` in `src-tauri`. Cohere is on by default and needs CMake and a C++ compiler; add `--no-default-features` to leave it out.

`pnpm typecheck` and `pnpm test` check the frontend alone.
