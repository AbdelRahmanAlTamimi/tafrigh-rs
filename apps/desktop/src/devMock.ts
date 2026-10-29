// Lets `pnpm dev` run in an ordinary browser, which has no Tauri app behind it: answers the
// app's commands with sample data. Never part of a production build.

import { mockIPC } from "@tauri-apps/api/mocks";

import type { RunRequest } from "./ipc";

export function installDevMock(): void {
  if ("__TAURI_INTERNALS__" in window) return;
  mockIPC((command, args) => {
    switch (command) {
      case "preview_command": {
        const request = (args as { request: RunRequest }).request;
        return `tafrigh transcribe ${request.inputs.join(" ")} --transcriber ${request.transcriber}`.trim();
      }
      case "plugin:dialog|open":
        return ["/home/user/lectures/lecture-01.mp3", "/home/user/lectures/lecture-02.mp3"];
      default:
        return undefined;
    }
  });
}
