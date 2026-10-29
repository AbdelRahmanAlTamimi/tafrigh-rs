// Lets `pnpm dev` run in an ordinary browser, which has no Tauri app behind it: answers the
// app's commands with sample data and plays a short sample run. Never part of a production build.

import { mockIPC } from "@tauri-apps/api/mocks";

import type { ItemResult, RunEvent, RunReport, RunRequest } from "./ipc";

interface TauriWindow {
  __TAURI_INTERNALS__: { runCallback(id: number, data: unknown): void };
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let stopped = false;
let tokensSaved = false;
const store = new Map<string, unknown>();

/** Sends `event` down the channel the app passed to `start_run`. */
function sender(channel: unknown): (event: RunEvent) => void {
  const id = typeof channel === "string" ? Number(channel.split(":")[1]) : (channel as { id: number }).id;
  let index = 0;
  return (event) => {
    const internals = (window as unknown as TauriWindow).__TAURI_INTERNALS__;
    internals.runCallback(id, { index: index++, message: event });
  };
}

async function samplePlayRun(send: (event: RunEvent) => void): Promise<RunReport> {
  stopped = false;
  const log = (level: "info" | "warn" | "error", text: string, time: string) =>
    send({ type: "log", line: { time, level, text } });
  const items: ItemResult[] = [];
  const names = ["lecture-01", "lecture-02", "lecture-03"];
  send({ type: "inputResolving", input: "lectures/" });
  await pause(500);
  send({ type: "inputResolved", input: "lectures/", items: names.length });
  log("info", "Wit.ai: 1 token(s), language ar", "00:00.172");
  for (const [i, id] of names.entries()) {
    const item = { id, title: `${id}.mp3` };
    send({ type: "itemStarted", item, position: i + 1, total: names.length });
    if (i === 1) {
      send({ type: "itemSkipped", item });
      items.push({ item, status: "skipped" });
      continue;
    }
    send({ type: "decodeStarted", item, duration: 120 });
    for (let c = 0; c < 6; c++) {
      if (stopped) return { items, failedInputs: [], transcribed: items.length, skipped: 1, failed: 0, exitCode: 130, error: null };
      send({ type: "decoded", item, seconds: (c + 1) * 20 });
      send({ type: "chunkQueued", item, index: c, start: c * 20, end: c * 20 + 19 });
      await pause(700);
      if (i === 2 && c === 2) {
        send({ type: "itemFailed", item, error: "Wit rejected the token: 401 Unauthorized" });
        log("error", `${id}.mp3: Wit rejected the token: 401 Unauthorized`, "00:03.905");
        items.push({ item, status: "failed", error: "Wit rejected the token: 401 Unauthorized" });
        break;
      }
      send({ type: "chunkRecognized", item, index: c, start: c * 20, end: c * 20 + 19, empty: false });
    }
    if (i !== 2) {
      send({ type: "segmented", item, chunks: 6 });
      send({ type: "itemFinished", item, segments: 98, outputs: [`/home/user/transcripts/${id}.srt`, `/home/user/transcripts/${id}.txt`] });
      items.push({ item, status: "transcribed", segments: 98, outputs: [`/home/user/transcripts/${id}.srt`, `/home/user/transcripts/${id}.txt`] });
    }
  }
  return { items, failedInputs: [], transcribed: 1, skipped: 1, failed: 1, exitCode: 3, error: null };
}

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
      case "start_run": {
        const { request, onEvent } = args as { request: RunRequest; onEvent: unknown };
        if (request.witTokens) tokensSaved = true;
        return samplePlayRun(sender(onEvent));
      }
      case "wit_tokens_saved":
        return tokensSaved;
      case "forget_wit_tokens":
        tokensSaved = false;
        return undefined;
      case "preflight":
        // `?preflight=missing` shows how a missing program is reported.
        return new URLSearchParams(location.search).get("preflight") === "missing"
          ? [{ tool: "ffmpeg", program: "ffmpeg", status: "notFound", detail: null }]
          : [];
      case "plugin:store|load":
        return 1;
      case "plugin:store|get": {
        const key = (args as { key: string }).key;
        return [store.get(key) ?? null, store.has(key)];
      }
      case "plugin:store|set":
        store.set((args as { key: string }).key, (args as { value: unknown }).value);
        return undefined;
      case "plugin:store|entries":
        return [...store.entries()];
      case "plugin:store|save":
        return undefined;
      case "read_transcript":
        return {
          format: "srt",
          lines: [],
          cues: [
            { start: "00:00:00,500", end: "00:00:02,250", text: "اللغة العربية من أوسع اللغات مفردات" },
            { start: "00:00:02,250", end: "00:00:05,100", text: "وقد حفظت لنا كتب التراث كثيرا من شواهدها" },
            { start: "00:00:05,100", end: "00:00:09,800", text: "ثم جاء بعدهم من جمع ما تفرق وبوّب ما اختلط" },
            { start: "00:00:09,800", end: "00:00:14,000", text: "فصارت المعاجم مرجعا لكل من أراد أن يتعلم" },
          ],
        };
      case "open_path":
        return undefined;
      case "cancel_run":
        stopped = true;
        return undefined;
      default:
        return undefined;
    }
  });
}
