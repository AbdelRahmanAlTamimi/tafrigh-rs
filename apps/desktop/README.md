# Tafrigh desktop

A desktop app for [tafrigh](../../README.md), built with Tauri v2, React and TypeScript. It is a front end for the `tafrigh` library crates and its look comes from [`design-system/`](../../design-system).

This is its own Cargo workspace: the root workspace's checks, versions and releases don't include it.

## Develop

Install the tools with `mise install` from the repository root, then install the Tauri system libraries for your platform ([prerequisites](https://v2.tauri.app/start/prerequisites/)).

```sh
cd apps/desktop
pnpm install
cargo tauri dev
```

`pnpm typecheck` and `pnpm test` check the frontend alone.
