import { Fragment, useEffect, useRef, useState } from "react";

import { Badge } from "./feedback";
import { Button } from "./controls";
import { cx } from "./cx";
import { Icon, Spinner, type IconName } from "./Icon";

export type RunItemState =
  | "queued"
  | "resolving"
  | "downloading"
  | "decoding"
  | "fetching"
  | "transcribing"
  | "done"
  | "skipped"
  | "failed";

export interface RunItemProps {
  title: string;
  position?: number;
  total?: number;
  className?: string;
  elapsed?: string;
  message?: string;
  percent?: number;
  state?: RunItemState;
  chunks?: { done: number; total: number };
  chunksLabel?: string;
}

const RUN_ICONS: Record<RunItemState, IconName> = {
  queued: "waiting",
  resolving: "transcript",
  downloading: "transcript",
  decoding: "transcript",
  fetching: "transcript",
  transcribing: "transcript",
  done: "done",
  skipped: "skip",
  failed: "failed",
};

export function RunItem({
  title,
  position,
  total,
  className,
  elapsed,
  message,
  percent,
  state = "queued",
  chunks,
  chunksLabel,
}: RunItemProps) {
  const busy = state === "resolving" || state === "downloading" || state === "fetching" || state === "decoding";
  const pct = chunks?.total ? Math.min(100, Math.round((chunks.done / chunks.total) * 100)) : percent;
  const showBar = state === "transcribing" || (state === "decoding" && pct != null);
  const line = message ?? (chunks ? `${chunks.done}/${chunks.total}${chunksLabel ? ` ${chunksLabel}` : ""}` : null);
  return (
    <li className={cx("tf-run", className)} data-state={state}>
      <span className="tf-run-icon">{busy ? <Spinner /> : <Icon name={RUN_ICONS[state]} size={20} />}</span>
      <span className="tf-run-title" title={title}>
        {title}
      </span>
      {total ? (
        <span className="tf-run-position" dir="ltr">
          [{position}/{total}]
        </span>
      ) : (
        <span />
      )}
      <div className="tf-run-detail">
        {showBar ? <progress className="tf-progress" max={100} value={pct} aria-label={title} /> : null}
        {line || elapsed ? (
          <div className="tf-run-state">
            <span>{line}</span>
            {elapsed ? (
              <span className="tf-run-clock" dir="ltr">
                {elapsed}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}

export type ExitCode = 0 | 1 | 2 | 3 | 130;

const EXIT: Record<ExitCode, [string, "success" | "danger" | "warning" | "neutral"]> = {
  0: ["Success", "success"],
  1: ["Setup, filesystem or other runtime error", "danger"],
  2: ["Invalid arguments", "danger"],
  3: ["Finished, but some inputs or items failed", "warning"],
  130: ["Interrupted with Ctrl-C", "neutral"],
};

export interface RunSummaryProps {
  transcribed?: number;
  skipped?: number;
  failed?: number;
  exitCode?: ExitCode;
  exitText?: string;
  label?: string;
  labels?: { transcribed?: string; skipped?: string; failed?: string; exit?: string };
  className?: string;
}

export function RunSummary({ transcribed = 0, skipped, failed, exitCode, exitText, label, labels, className }: RunSummaryProps) {
  const text = { transcribed: "transcribed", skipped: "skipped", failed: "failed", exit: "Exit", ...labels };
  const exit = exitCode != null ? EXIT[exitCode] : null;
  return (
    <div className={cx("tf-summary", className)}>
      <div className="tf-counts" role="group" aria-label={label}>
        <p className="tf-count" data-tone="success">
          <b>{transcribed}</b>
          <span>{text.transcribed}</span>
        </p>
        {skipped ? (
          <p className="tf-count" data-tone="skipped">
            <b>{skipped}</b>
            <span>{text.skipped}</span>
          </p>
        ) : null}
        {failed ? (
          <p className="tf-count" data-tone="danger">
            <b>{failed}</b>
            <span>{text.failed}</span>
          </p>
        ) : null}
      </div>
      {exit ? (
        <p className="tf-exit">
          <Badge tone={exit[1]}>{exitText ?? exit[0]}</Badge>
          <span>{text.exit}</span>
          <code dir="ltr">{exitCode}</code>
        </p>
      ) : null}
    </div>
  );
}

export interface LogLine {
  time: string;
  level: "info" | "warn" | "error" | "debug";
  text: string;
}

export interface LogPaneProps {
  lines: LogLine[];
  label?: string;
  height?: string;
  className?: string;
}

export function LogPane({ lines, label = "Log", height, className }: LogPaneProps) {
  const pane = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Follow new lines unless the reader has scrolled up.
    const el = pane.current;
    if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 48) el.scrollTop = el.scrollHeight;
  }, [lines.length]);
  return (
    <div
      ref={pane}
      className={cx("tf-log", className)}
      role="log"
      tabIndex={0}
      aria-label={label}
      style={height ? { maxHeight: height } : undefined}
    >
      {lines.map((line, i) => (
        <div key={i} className="tf-log-line">
          <span className="tf-log-time">{line.time}</span>
          <span className="tf-log-level" data-level={line.level}>
            {line.level.toUpperCase()}
          </span>
          <span className="tf-log-text">{line.text}</span>
        </div>
      ))}
    </div>
  );
}

export interface CommandPreviewProps {
  command: string;
  copyLabel?: string;
  copiedLabel?: string;
  className?: string;
}

export function CommandPreview({ command, copyLabel, copiedLabel, className }: CommandPreviewProps) {
  const [copied, setCopied] = useState(false);
  const parts = command.match(/"[^"]*"|'[^']*'|\S+/g) ?? [];
  const copy = () => {
    void navigator.clipboard?.writeText(command).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className={cx("tf-command", className)} dir="ltr">
      <span className="tf-command-prompt" aria-hidden="true">
        $
      </span>
      <code>
        {parts.map((part, i) => {
          const cls = i === 0 ? "tf-bin" : part.startsWith("-") ? "tf-flag" : undefined;
          return (
            <Fragment key={i}>
              {i ? " " : null}
              {cls ? <span className={cls}>{part}</span> : part}
            </Fragment>
          );
        })}
      </code>
      {copyLabel ? (
        <Button size="sm" icon={copied ? "check" : "copy"} onClick={copy}>
          {copied ? (copiedLabel ?? copyLabel) : copyLabel}
        </Button>
      ) : null}
    </div>
  );
}

export interface Cue {
  start: string;
  end: string;
  text: string;
}

export interface CueListProps {
  cues: Cue[];
  title?: string;
  maxHeight?: string;
  emptyLabel?: string;
  className?: string;
}

export function CueList({ cues, title, maxHeight, emptyLabel = "…", className }: CueListProps) {
  return (
    <section className={className}>
      {title ? <h3 className="tf-transcript-title">{title}</h3> : null}
      <ol className="tf-cues" role="list" tabIndex={0} aria-label={title} style={maxHeight ? { maxHeight } : undefined}>
        {cues.map((cue, i) => (
          <li key={i} className="tf-cue">
            <p>
              <span className="tf-cue-number">{i + 1}</span>
              <bdi className="tf-cue-time" dir="ltr">
                {cue.start} --&gt; {cue.end}
              </bdi>
            </p>
            {cue.text ? (
              <p className="tf-cue-text">{cue.text}</p>
            ) : (
              <p className="tf-cue-text" data-empty="">
                {emptyLabel}
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
