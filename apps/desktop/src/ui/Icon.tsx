import { cx } from "./cx";
import { ICONS, type IconName } from "./icons";

export type { IconName };

export interface IconProps {
  name: IconName;
  size?: number;
  title?: string;
  className?: string;
}

/** Heroicons and Lucide paths, drawn in `currentColor`. */
export function Icon({ name, size, title, className }: IconProps) {
  const icon = ICONS[name];
  const side = size ?? icon.size;
  return (
    <svg
      className={cx("tf-icon", className)}
      viewBox={icon.vb}
      width={side}
      height={side}
      focusable="false"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}

export interface SpinnerProps {
  label?: string;
  className?: string;
}

export function Spinner({ label, className }: SpinnerProps) {
  return (
    <span
      className={cx("tf-spinner", className)}
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}

export function Ornament({ className }: { className?: string }) {
  return (
    <svg className={cx("tf-ornament", className)} viewBox="0 0 144 12" aria-hidden="true" focusable="false">
      <path d="M0 6h60M84 6h60" stroke="currentColor" fill="none" />
      <path d="M72 1l5 5-5 5-5-5z" fill="currentColor" />
      <circle cx={63} cy={6} r={1} fill="currentColor" />
      <circle cx={81} cy={6} r={1} fill="currentColor" />
    </svg>
  );
}
