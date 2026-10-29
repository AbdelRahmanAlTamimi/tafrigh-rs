import type { Advanced, RunRequest, Transcriber } from "../ipc";

export const FORMATS = ["txt", "srt", "vtt", "csv", "tsv", "json"] as const;

export const COHERE_MODELS = ["bf16", "f16", "q8_0", "q6_k", "q5_k_m", "q4_k_m"] as const;

/** Advanced options typed as text; empty means "the CLI's default". */
export const NUMBER_OPTIONS = [
  "minWords",
  "sample",
  "maxChunk",
  "vadThreshold",
  "minSpeechMs",
  "minSilenceMs",
  "speechPadMs",
  "pad",
  "padNoise",
  "resendGaps",
  "witRps",
  "witConcurrency",
  "witAttempts",
  "witMaxAudio",
] as const;

export const TEXT_OPTIONS = [
  "vad",
  "onChunkError",
  "witEndpoint",
  "witAudio",
  "witApiUrl",
  "witApiVersion",
  "model",
  "device",
  "modelDir",
  "ytDlpArgs",
  "downloadDir",
  "ytDlp",
  "ffmpeg",
  "ffprobe",
] as const;

type NumberOption = (typeof NUMBER_OPTIONS)[number];
type TextOption = (typeof TEXT_OPTIONS)[number];

/** Every default from docs/cli.md, shown as placeholders. Chunking defaults depend on the backend. */
export const DEFAULTS: Record<string, string> = {
  minWords: "1",
  sample: "0",
  vad: "silero",
  vadThreshold: "0.5",
  minSpeechMs: "500",
  minSilenceMs: "300",
  speechPadMs: "250",
  pad: "0.5",
  resendGaps: "1.0",
  onChunkError: "abort",
  witRps: "1.0",
  witAttempts: "5",
  witEndpoint: "dictation",
  witAudio: "opus",
  witApiUrl: "https://api.wit.ai",
  witApiVersion: "20240304",
  model: "q8_0",
  device: "auto",
  ytDlp: "yt-dlp",
  ffmpeg: "ffmpeg",
  ffprobe: "ffprobe",
};

/** Chunking defaults that differ by backend (docs/cli.md: `--max-chunk`, `--merge`). */
export const CHUNKING = {
  wit: { maxChunk: "15", merge: false },
  cohere: { maxChunk: "30", merge: true },
} as const;

export interface FormState {
  inputs: string[];
  transcriber: Transcriber | "";
  language: string;
  witTokens: string;
  formats: string[];
  recursive: boolean;
  skipExisting: boolean;
  words: boolean;
  outputDir: string;
  outputMode: "tree-to-tree" | "flat";
  verbose: 0 | 1 | 2;
  keepUncompacted: boolean;
  saveMetadata: boolean;
  /** Set once the person flips merging; until then the backend's default applies. */
  merge: boolean | undefined;
  options: Record<NumberOption | TextOption, string>;
}

export function emptyForm(): FormState {
  const options = Object.fromEntries([...NUMBER_OPTIONS, ...TEXT_OPTIONS].map((key) => [key, ""])) as FormState["options"];
  return {
    inputs: [],
    transcriber: "",
    language: "",
    witTokens: "",
    formats: [...FORMATS],
    recursive: false,
    skipExisting: false,
    words: false,
    outputDir: "",
    outputMode: "tree-to-tree",
    verbose: 0,
    keepUncompacted: false,
    saveMetadata: false,
    merge: undefined,
    options,
  };
}

function text(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

function number(value: string): number | undefined {
  const trimmed = text(value);
  if (trimmed === undefined) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** The form as the request the app sends. Options left empty are left out. */
export function toRequest(form: FormState): RunRequest {
  const { options } = form;
  const advanced: Advanced = {
    minWords: number(options.minWords),
    keepUncompacted: form.keepUncompacted,
    sample: number(options.sample),
    vad: text(options.vad) as Advanced["vad"],
    maxChunk: number(options.maxChunk),
    merge: form.merge,
    vadThreshold: number(options.vadThreshold),
    minSpeechMs: number(options.minSpeechMs),
    minSilenceMs: number(options.minSilenceMs),
    speechPadMs: number(options.speechPadMs),
    pad: number(options.pad),
    padNoise: number(options.padNoise),
    resendGaps: number(options.resendGaps),
    onChunkError: text(options.onChunkError) as Advanced["onChunkError"],
    witRps: number(options.witRps),
    witConcurrency: number(options.witConcurrency),
    witAttempts: number(options.witAttempts),
    witMaxAudio: number(options.witMaxAudio),
    witEndpoint: text(options.witEndpoint) as Advanced["witEndpoint"],
    witAudio: text(options.witAudio) as Advanced["witAudio"],
    witApiUrl: text(options.witApiUrl),
    witApiVersion: text(options.witApiVersion),
    model: text(options.model),
    device: text(options.device),
    modelDir: text(options.modelDir),
    ytDlpArgs: text(options.ytDlpArgs),
    downloadDir: text(options.downloadDir),
    saveMetadata: form.saveMetadata,
    ytDlp: text(options.ytDlp),
    ffmpeg: text(options.ffmpeg),
    ffprobe: text(options.ffprobe),
  };
  const outputDir = text(form.outputDir);
  return {
    inputs: form.inputs,
    transcriber: form.transcriber,
    language: text(form.language),
    recursive: form.recursive,
    outputDir,
    outputMode: outputDir ? form.outputMode : undefined,
    // All six segment formats is the CLI's own default, `all`.
    formats: form.formats.length === FORMATS.length ? undefined : form.formats,
    words: form.words,
    skipExisting: form.skipExisting,
    verbose: form.verbose,
    witTokens: text(form.witTokens),
    advanced,
  };
}
