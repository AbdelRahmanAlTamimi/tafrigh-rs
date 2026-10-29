import type { LogLine, RunEvent } from "../ipc";
import type { RunItemState } from "../ui";

/** One item of the run, driven by the event stream. */
export interface ItemState {
  id: string;
  title: string;
  /** 1-based position within its input, and the number of items in it. */
  position: number;
  total: number;
  state: RunItemState;
  startedAt: number;
  endedAt?: number;
  /** Container duration and how much of it is decoded, in seconds. */
  duration: number | null;
  decoded: number;
  segmented: boolean;
  chunks: { done: number; total: number };
  segments?: number;
  error?: string;
}

export interface RunState {
  /** Items in the order they started, and inputs that could not be expanded. */
  items: ItemState[];
  resolving: string | null;
  /** Items found so far across the resolved inputs. */
  expected: number;
  download: { downloaded: number; total: number } | null;
  logs: LogLine[];
}

const MAX_LOG_LINES = 2000;

export function initialRun(): RunState {
  return { items: [], resolving: null, expected: 0, download: null, logs: [] };
}

function update(state: RunState, id: string, change: (item: ItemState) => ItemState): RunState {
  return { ...state, items: state.items.map((item) => (item.id === id ? change(item) : item)) };
}

function finished(item: ItemState): boolean {
  return item.state === "done" || item.state === "skipped" || item.state === "failed";
}

/** The run after `event`. */
export function applyEvent(state: RunState, event: RunEvent, now: number): RunState {
  if (event.type === "log") {
    const logs = [...state.logs, event.line];
    return { ...state, logs: logs.length > MAX_LOG_LINES ? logs.slice(-MAX_LOG_LINES) : logs };
  }
  if (event.type === "modelDownload") {
    return { ...state, download: { downloaded: event.downloaded, total: event.total } };
  }
  // Anything but a download means the model is ready.
  const next = state.download ? { ...state, download: null } : state;
  switch (event.type) {
    case "inputResolving":
      return { ...next, resolving: event.input };
    case "inputResolved":
      return { ...next, resolving: null, expected: next.expected + event.items };
    case "inputFailed":
      return {
        ...next,
        resolving: null,
        items: [
          ...next.items,
          {
            id: `input:${event.input}`,
            title: event.input,
            position: 0,
            total: 0,
            state: "failed",
            startedAt: now,
            endedAt: now,
            duration: null,
            decoded: 0,
            segmented: false,
            chunks: { done: 0, total: 0 },
            error: event.error,
          },
        ],
      };
    case "itemStarted":
      return {
        ...next,
        items: [
          ...next.items,
          {
            id: event.item.id,
            title: event.item.title ?? event.item.id,
            position: event.position,
            total: event.total,
            state: "decoding",
            startedAt: now,
            duration: null,
            decoded: 0,
            segmented: false,
            chunks: { done: 0, total: 0 },
          },
        ],
      };
    case "itemSkipped":
      return update(next, event.item.id, (item) => ({ ...item, state: "skipped", endedAt: now }));
    case "downloading":
      return update(next, event.item.id, (item) => ({ ...item, state: "downloading" }));
    case "fetchingCaptions":
      return update(next, event.item.id, (item) => ({ ...item, state: "fetching" }));
    case "decodeStarted":
      return update(next, event.item.id, (item) => ({ ...item, state: "decoding", duration: event.duration }));
    case "decoded":
      return update(next, event.item.id, (item) => ({ ...item, decoded: event.seconds }));
    case "chunkQueued":
      return update(next, event.item.id, (item) => ({
        ...item,
        state: "transcribing",
        chunks: { ...item.chunks, total: item.chunks.total + 1 },
      }));
    case "chunkRecognized":
    case "chunkSkipped":
      return update(next, event.item.id, (item) => ({
        ...item,
        chunks: { ...item.chunks, done: item.chunks.done + 1 },
      }));
    case "segmented":
      return update(next, event.item.id, (item) => ({
        ...item,
        segmented: true,
        chunks: { ...item.chunks, total: event.chunks },
      }));
    case "itemFinished":
      return update(next, event.item.id, (item) => ({
        ...item,
        state: "done",
        endedAt: now,
        segments: event.segments,
      }));
    case "itemFailed":
      return update(next, event.item.id, (item) => ({ ...item, state: "failed", endedAt: now, error: event.error }));
  }
}

export function counts(state: RunState): { transcribed: number; skipped: number; failed: number } {
  const count = (wanted: RunItemState) => state.items.filter((item) => item.state === wanted).length;
  return { transcribed: count("done"), skipped: count("skipped"), failed: count("failed") };
}

/** Overall progress, from the items finished out of the items found so far. */
export function overallPercent(state: RunState): number | undefined {
  const total = Math.max(state.expected, state.items.length);
  if (total === 0) return undefined;
  return Math.round((state.items.filter(finished).length / total) * 100);
}

/** The item being worked on, preferring the one that started last. */
export function current(state: RunState): ItemState | undefined {
  return [...state.items].reverse().find((item) => !finished(item));
}

/** Elapsed time as `01:05:09`, like the CLI's `[00:01:48]`. */
export function clock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
}
