import { describe, expect, it } from "vitest";

import type { RunEvent } from "../ipc";
import { applyEvent, clock, counts, current, initialRun, overallPercent } from "./run";

const item = { id: "lecture", title: "lecture.mp3" };

function play(events: RunEvent[], now = 1000) {
  return events.reduce((state, event) => applyEvent(state, event, now), initialRun());
}

describe("applyEvent", () => {
  it("follows an item from decoding to done", () => {
    const events: RunEvent[] = [
      { type: "inputResolved", input: "lectures", items: 2 },
      { type: "itemStarted", item, position: 1, total: 2 },
      { type: "decodeStarted", item, duration: 60 },
      { type: "chunkQueued", item, index: 0, start: 0, end: 10 },
      { type: "chunkQueued", item, index: 1, start: 10, end: 20 },
      { type: "chunkRecognized", item, index: 0, start: 0, end: 10, empty: false },
    ];
    let state = play(events);
    expect(state.items[0]).toMatchObject({ state: "transcribing", chunks: { done: 1, total: 2 }, duration: 60 });
    expect(current(state)?.id).toBe("lecture");
    expect(overallPercent(state)).toBe(0);

    state = play([
      ...events,
      { type: "chunkSkipped", item, index: 1, start: 10, end: 20, error: "boom" },
      { type: "segmented", item, chunks: 2 },
      { type: "itemFinished", item, segments: 5, outputs: ["a.txt"] },
    ]);
    expect(state.items[0]).toMatchObject({ state: "done", segments: 5, chunks: { done: 2, total: 2 }, segmented: true });
    expect(counts(state)).toEqual({ transcribed: 1, skipped: 0, failed: 0 });
    expect(overallPercent(state)).toBe(50);
    expect(current(state)).toBeUndefined();
  });

  it("counts skipped and failed items and failed inputs", () => {
    const other = { id: "b", title: null };
    const state = play([
      { type: "inputFailed", input: "nope/", error: "not found" },
      { type: "itemStarted", item, position: 1, total: 2 },
      { type: "itemSkipped", item },
      { type: "itemStarted", item: other, position: 2, total: 2 },
      { type: "itemFailed", item: other, error: "Wit rejected the token" },
    ]);
    expect(counts(state)).toEqual({ transcribed: 0, skipped: 1, failed: 2 });
    expect(state.items.find((entry) => entry.id === "b")).toMatchObject({ title: "b", error: "Wit rejected the token" });
  });

  it("shows the model download until anything else happens", () => {
    let state = play([{ type: "modelDownload", downloaded: 5, total: 10 }]);
    expect(state.download).toEqual({ downloaded: 5, total: 10 });
    state = applyEvent(state, { type: "inputResolving", input: "x" }, 0);
    expect(state.download).toBeNull();
    expect(state.resolving).toBe("x");
  });

  it("keeps the last 2000 log lines", () => {
    const lines: RunEvent[] = Array.from({ length: 2100 }, (_, i) => ({
      type: "log",
      line: { time: "00:00.000", level: "info", text: String(i) },
    }));
    const state = play(lines);
    expect(state.logs).toHaveLength(2000);
    expect(state.logs[0].text).toBe("100");
  });
});

describe("clock", () => {
  it("keeps one width like the CLI's elapsed time", () => {
    expect(clock(0)).toBe("00:00:00");
    expect(clock(108.9)).toBe("00:01:48");
    expect(clock(3725)).toBe("01:02:05");
  });
});
