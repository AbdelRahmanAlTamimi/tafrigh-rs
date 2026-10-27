import { useId, useState } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cx } from "./cx";
import { Icon, type IconName } from "./Icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
  size?: "sm";
  block?: boolean;
  icon?: IconName;
  iconEnd?: IconName;
}

export function Button({ variant = "secondary", size, block, icon, iconEnd, className, children, type, ...rest }: ButtonProps) {
  return (
    <button
      type={type ?? "button"}
      className={cx("tf-btn", `tf-btn--${variant}`, size === "sm" && "tf-btn--sm", block && "tf-btn--block", className)}
      {...rest}
    >
      {icon ? <Icon name={icon} size={16} /> : null}
      {children}
      {iconEnd ? (
        <span className={iconEnd === "forward" ? "tf-forward" : undefined} style={{ display: "flex" }}>
          <Icon name={iconEnd} size={16} />
        </span>
      ) : null}
    </button>
  );
}

export interface DropzoneProps {
  title: string;
  hint?: string;
  noFile?: string;
  fileName?: string;
  invalid?: boolean;
  /** Set while files are dragged over the window. */
  over?: boolean;
  disabled?: boolean;
  icon?: IconName;
  label?: string;
  className?: string;
  /** Opens the native file dialog. A webview file input gives no file paths, so there is none. */
  onPick?: () => void;
}

export function Dropzone({
  title,
  hint,
  noFile,
  fileName,
  invalid,
  over,
  disabled,
  icon = "upload",
  label,
  className,
  onPick,
}: DropzoneProps) {
  const chosen = Boolean(fileName);
  return (
    <div className={cx("tf-dropzone", className)} data-state={invalid ? "invalid" : over ? "over" : undefined}>
      <input type="button" aria-label={label ?? title} disabled={disabled} onClick={onPick} />
      <span className="tf-dropzone-icon">
        <Icon name={icon} size={24} />
      </span>
      <p className="tf-dropzone-title">{title}</p>
      {hint ? <p className="tf-dropzone-hint">{hint}</p> : null}
      <p className="tf-file-name" data-chosen={chosen ? "" : undefined}>
        {chosen ? fileName : noFile}
      </p>
    </div>
  );
}

export interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
  as?: "input" | "select" | "textarea";
  mono?: boolean;
  id?: string;
  className?: string;
  children?: ReactNode;
  [attr: string]: unknown;
}

export function Field({ as: As = "input", label, hint, error, mono, id, className, children, ...rest }: FieldProps) {
  const uid = useId();
  const fieldId = id ?? `tf-${uid.replace(/:/g, "")}`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-err` : undefined;
  const props: Record<string, unknown> = {
    ...rest,
    id: fieldId,
    className: cx("tf-input", mono && "tf-input--mono"),
    "aria-describedby": [hintId, errorId].filter(Boolean).join(" ") || undefined,
    "aria-invalid": error ? "true" : undefined,
  };
  if (As === "input" && !props.type) props.type = "text";
  return (
    <div className={cx("tf-field", className)}>
      {label ? (
        <label className="tf-label" htmlFor={fieldId}>
          {label}
        </label>
      ) : null}
      <As {...props}>{children}</As>
      {hint ? (
        <p className="tf-hint" id={hintId}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="tf-field-error" id={errorId} role="alert">
          <Icon name="failed" size={16} />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export interface SwitchProps {
  label: string;
  hint?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
}

export function Switch({ label, hint, checked, defaultChecked, disabled, onChange, className }: SwitchProps) {
  return (
    <label className={cx("tf-switch", className)}>
      <span className="tf-switch-wrap">
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          onChange={onChange ? (event) => onChange(event.target.checked) : undefined}
        />
        <span className="tf-switch-track" aria-hidden="true" />
      </span>
      <span className="tf-switch-text">
        <span className="tf-label">{label}</span>
        {hint ? <span className="tf-hint">{hint}</span> : null}
      </span>
    </label>
  );
}

export interface ChoiceOption {
  value: string;
  title: string;
  description?: string;
  icon?: IconName;
  badge?: string;
  disabled?: boolean;
}

export interface ChoiceCardsProps {
  legend?: string;
  name?: string;
  options: ChoiceOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function ChoiceCards({ legend, name = "choice", options, value, defaultValue, onChange, className }: ChoiceCardsProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const pick = (next: string) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return (
    <fieldset className={cx("tf-fieldset", className)}>
      {legend ? <legend className="tf-legend">{legend}</legend> : null}
      <div className="tf-choices">
        {options.map((option) => (
          <label key={option.value} className="tf-choice">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={current === option.value}
              disabled={option.disabled}
              onChange={() => pick(option.value)}
            />
            <span className="tf-choice-head">
              {option.icon ? <Icon name={option.icon} size={20} /> : null}
              <span className="tf-choice-title">{option.title}</span>
              <Icon name="done" size={20} className="tf-choice-check" />
            </span>
            {option.description ? <span className="tf-choice-desc">{option.description}</span> : null}
            {option.badge ? <span className="tf-badge">{option.badge}</span> : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export interface FormatChipsProps {
  legend?: string;
  hint?: string;
  options: (string | { value: string; label: string })[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  className?: string;
}

export function FormatChips({ legend, hint, options, value, defaultValue, onChange, className }: FormatChipsProps) {
  const [inner, setInner] = useState(defaultValue ?? []);
  const current = value !== undefined ? value : inner;
  const toggle = (item: string) => {
    const next = current.includes(item) ? current.filter((x) => x !== item) : [...current, item];
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return (
    <fieldset className={cx("tf-fieldset", className)}>
      {legend ? <legend className="tf-legend">{legend}</legend> : null}
      <div className="tf-chips">
        {options.map((option) => {
          const item = typeof option === "string" ? option : option.value;
          const label = typeof option === "string" ? option : option.label;
          return (
            <label key={item} className="tf-chip">
              <input type="checkbox" checked={current.includes(item)} onChange={() => toggle(item)} />
              <Icon name="check" size={16} />
              <span>{label}</span>
            </label>
          );
        })}
      </div>
      {hint ? <p className="tf-hint">{hint}</p> : null}
    </fieldset>
  );
}
