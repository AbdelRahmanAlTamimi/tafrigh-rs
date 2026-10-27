import type { ReactNode } from "react";

import { cx } from "./cx";
import { Icon, type IconName } from "./Icon";

export interface BadgeProps {
  tone?: "success" | "warning" | "danger" | "neutral";
  icon?: IconName | null;
  className?: string;
  children?: ReactNode;
}

const BADGE_ICONS: Record<NonNullable<BadgeProps["tone"]>, IconName | null> = {
  success: "check",
  danger: "failed",
  warning: "warning",
  neutral: null,
};

export function Badge({ tone, icon, className, children }: BadgeProps) {
  if (!tone) return <span className={cx("tf-badge", className)}>{children}</span>;
  const name = icon === undefined ? BADGE_ICONS[tone] : icon;
  return (
    <span className={cx("tf-badge--status", `tf-badge--${tone}`, className)}>
      {name ? <Icon name={name} size={tone === "success" ? 14 : 16} /> : null}
      {children}
    </span>
  );
}

export interface NoticeProps {
  tone?: "warning" | "danger" | "info" | "success";
  title?: string;
  icon?: IconName;
  className?: string;
  children?: ReactNode;
}

const NOTICE_ICONS: Record<NonNullable<NoticeProps["tone"]>, IconName> = {
  warning: "warning",
  danger: "failed",
  info: "info",
  success: "done",
};

export function Notice({ tone = "warning", title, icon, className, children }: NoticeProps) {
  return (
    <div
      className={cx("tf-notice", tone !== "warning" && `tf-notice--${tone}`, className)}
      role={tone === "danger" ? "alert" : undefined}
    >
      <Icon name={icon ?? NOTICE_ICONS[tone]} size={20} />
      <div className="tf-notice-body">
        {title ? <p className="tf-notice-title">{title}</p> : null}
        {children}
      </div>
    </div>
  );
}

export interface ProgressBarProps {
  value?: number;
  max?: number;
  label?: string;
  meta?: ReactNode;
  tone?: "danger";
  className?: string;
}

export function ProgressBar({ value, max = 100, label, meta, tone, className }: ProgressBarProps) {
  return (
    <div className={cx("tf-progress-wrap", className)}>
      <progress className="tf-progress" max={max} value={value} data-tone={tone} aria-label={label ?? "Progress"} />
      {label || meta ? (
        <div className="tf-progress-meta">
          <span>{label}</span>
          <span>{meta}</span>
        </div>
      ) : null}
    </div>
  );
}

export interface StepsProps {
  steps: string[];
  current: number;
  failed?: boolean;
  label?: string;
  className?: string;
}

export function Steps({ steps, current, failed, label, className }: StepsProps) {
  return (
    <ol
      className={cx("tf-steps", className)}
      role="list"
      aria-label={label}
      style={{ "--tf-steps": steps.length } as React.CSSProperties}
    >
      {steps.map((step, i) => {
        const state = i < current ? "done" : i === current ? (failed ? "failed" : "current") : "upcoming";
        return (
          <li key={step} className="tf-step" data-state={state} aria-current={i === current ? "step" : undefined}>
            <span className="tf-step-marker">{i < current ? <Icon name="check" size={16} /> : String(i + 1)}</span>
            <span>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}

export interface JobStatusProps {
  state?: "waiting" | "running" | "done" | "failed";
  status: ReactNode;
  percent?: number;
  percentLabel?: string;
  keepOpen?: ReactNode;
  bare?: boolean;
  className?: string;
  children?: ReactNode;
}

const JOB_ICONS: Record<NonNullable<JobStatusProps["state"]>, IconName> = {
  waiting: "waiting",
  running: "transcript",
  done: "done",
  failed: "failed",
};

export function JobStatus({
  state = "running",
  status,
  percent,
  percentLabel,
  keepOpen,
  bare,
  className,
  children,
}: JobStatusProps) {
  const active = state === "running" || state === "waiting";
  return (
    <div className={cx(bare ? "tf-job--bare" : "tf-card tf-job", className)} data-state={state}>
      <div className="tf-job-heading">
        <span className="tf-job-icon">
          <Icon name={JOB_ICONS[state]} size={20} />
        </span>
        <p className="tf-status" role="status">
          {status}
        </p>
        {percent != null ? <span className="tf-percent">{percentLabel ?? `${percent}%`}</span> : null}
      </div>
      {active && percent != null ? (
        <progress className="tf-progress" max={100} value={percent} aria-label={typeof status === "string" ? status : undefined} />
      ) : null}
      {keepOpen ? (
        <p className="tf-keep-open">
          <Icon name="warning" size={20} />
          <span>{keepOpen}</span>
        </p>
      ) : null}
      {children}
    </div>
  );
}
