// Mirrors src-tauri/src/dto.rs. Names are camelCase on the wire.

import { Channel, invoke } from "@tauri-apps/api/core";

export type Transcriber = "wit" | "cohere" | "youtube";

export interface Advanced {
  minWords?: number;
  keepUncompacted?: boolean;
  sample?: number;
  vad?: "silero" | "none";
  maxChunk?: number;
  merge?: boolean;
  vadThreshold?: number;
  minSpeechMs?: number;
  minSilenceMs?: number;
  speechPadMs?: number;
  pad?: number;
  padNoise?: number;
  resendGaps?: number;
  onChunkError?: "abort" | "skip";
  witRps?: number;
  witConcurrency?: number;
  witAttempts?: number;
  witMaxAudio?: number;
  witEndpoint?: "dictation" | "speech";
  witAudio?: "opus" | "wav";
  witApiUrl?: string;
  witApiVersion?: string;
  model?: string;
  device?: string;
  modelDir?: string;
  ytDlpArgs?: string;
  downloadDir?: string;
  saveMetadata?: boolean;
  ytDlp?: string;
  ffmpeg?: string;
  ffprobe?: string;
}

export interface RunRequest {
  inputs: string[];
  transcriber: Transcriber | "";
  language?: string;
  recursive?: boolean;
  outputDir?: string;
  outputMode?: "side-by-side" | "tree-to-tree" | "flat";
  formats?: string[];
  words?: boolean;
  skipExisting?: boolean;
  verbose?: 0 | 1 | 2;
  witTokens?: string;
  advanced?: Advanced;
}

export interface Item {
  id: string;
  title: string | null;
}

export interface LogLine {
  time: string;
  level: "info" | "warn" | "error" | "debug";
  text: string;
}

export type RunEvent =
  | { type: "inputResolving"; input: string }
  | { type: "inputResolved"; input: string; items: number }
  | { type: "inputFailed"; input: string; error: string }
  | { type: "itemStarted"; item: Item; position: number; total: number }
  | { type: "itemSkipped"; item: Item }
  | { type: "downloading"; item: Item }
  | { type: "fetchingCaptions"; item: Item }
  | { type: "decodeStarted"; item: Item; duration: number | null }
  | { type: "decoded"; item: Item; seconds: number }
  | { type: "chunkQueued"; item: Item; index: number; start: number; end: number }
  | { type: "chunkRecognized"; item: Item; index: number; start: number; end: number; empty: boolean }
  | { type: "chunkSkipped"; item: Item; index: number; start: number; end: number; error: string }
  | { type: "segmented"; item: Item; chunks: number }
  | { type: "itemFinished"; item: Item; segments: number; outputs: string[] }
  | { type: "itemFailed"; item: Item; error: string }
  | { type: "modelDownload"; downloaded: number; total: number }
  | { type: "log"; line: LogLine };

export type ItemOutcome =
  | { status: "transcribed"; segments: number; outputs: string[] }
  | { status: "skipped" }
  | { status: "failed"; error: string };

export type ItemResult = { item: Item } & ItemOutcome;

export type ExitCode = 0 | 1 | 2 | 3 | 130;

export interface RunReport {
  items: ItemResult[];
  failedInputs: { input: string; error: string }[];
  transcribed: number;
  skipped: number;
  failed: number;
  exitCode: ExitCode;
  error: string | null;
}

/** The command a request would run, with Wit tokens shown as `$TAFRIGH_WIT_TOKENS`. */
export function previewCommand(request: RunRequest): Promise<string> {
  return invoke("preview_command", { request });
}

/** Runs a transcription, calling `onEvent` as it goes, and resolves with how it ended. */
export function startRun(request: RunRequest, onEvent: (event: RunEvent) => void): Promise<RunReport> {
  const channel = new Channel<RunEvent>();
  channel.onmessage = onEvent;
  return invoke("start_run", { request, onEvent: channel });
}

/** Stops the run that is going, as Ctrl-C stops the CLI. */
export function cancelRun(): Promise<void> {
  return invoke("cancel_run");
}

export interface Cue {
  start: string;
  end: string;
  text: string;
}

/** A transcript to show: cues for a timed format, plain lines for txt. */
export interface Transcript {
  format: string;
  cues: Cue[];
  lines: string[];
}

/** The transcript in the best of an item's written files, or null when none can be shown. */
export function readTranscript(outputs: string[]): Promise<Transcript | null> {
  return invoke("read_transcript", { outputs });
}

/** Opens a file or folder the last run wrote. */
export function openPath(path: string): Promise<void> {
  return invoke("open_path", { path });
}

export interface ToolCheck {
  tool: "ffmpeg" | "ffprobe" | "yt-dlp" | "qjs";
  program: string;
  status: "ok" | "notFound" | "notExecutable" | "failed";
  detail: string | null;
}

/** Checks the programs a request needs, so a missing one is shown before the run. */
export function preflight(request: RunRequest): Promise<ToolCheck[]> {
  return invoke("preflight", { request });
}

/** Whether Wit tokens are saved in the system keychain. Rejects with why it can't be used. */
export function witTokensSaved(): Promise<boolean> {
  return invoke("wit_tokens_saved");
}

/** Deletes the Wit tokens saved in the system keychain. */
export function forgetWitTokens(): Promise<void> {
  return invoke("forget_wit_tokens");
}
