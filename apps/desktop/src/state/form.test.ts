import { describe, expect, it } from "vitest";

import { emptyForm, FORMATS, toRequest } from "./form";

describe("toRequest", () => {
  it("leaves out what the person did not set, so the CLI's defaults apply", () => {
    const request = toRequest({ ...emptyForm(), inputs: ["a.mp3"], transcriber: "wit" });
    expect(request.language).toBeUndefined();
    expect(request.outputDir).toBeUndefined();
    expect(request.witTokens).toBeUndefined();
    expect(request.advanced).toMatchObject({ maxChunk: undefined, merge: undefined, vad: undefined, ffmpeg: undefined });
  });

  it("sends the formats only when they are not all six, which is the CLI's default", () => {
    expect(toRequest(emptyForm()).formats).toBeUndefined();
    expect(toRequest({ ...emptyForm(), formats: ["srt", "txt"] }).formats).toEqual(["srt", "txt"]);
    expect(FORMATS).toHaveLength(6);
  });

  it("trims text and turns numbers into numbers", () => {
    const form = emptyForm();
    form.language = " ar ";
    form.witTokens = "  ";
    form.options.maxChunk = "20";
    form.options.vadThreshold = "0.6";
    form.options.ffmpeg = " /usr/bin/ffmpeg ";
    const request = toRequest(form);
    expect(request.language).toBe("ar");
    expect(request.witTokens).toBeUndefined();
    expect(request.advanced).toMatchObject({ maxChunk: 20, vadThreshold: 0.6, ffmpeg: "/usr/bin/ffmpeg" });
  });

  it("sends the output layout only with an output folder", () => {
    const form = { ...emptyForm(), outputMode: "flat" as const };
    expect(toRequest(form).outputMode).toBeUndefined();
    expect(toRequest({ ...form, outputDir: "out" }).outputMode).toBe("flat");
  });

  it("drops a number that is not one", () => {
    const form = emptyForm();
    form.options.pad = "abc";
    expect(toRequest(form).advanced?.pad).toBeUndefined();
  });
});
