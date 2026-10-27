import type * as React from 'react';

export type IconName =
  | 'upload' | 'free' | 'private' | 'arabic' | 'transcript' | 'done' | 'failed' | 'waiting' | 'warning' | 'lock' | 'info'
  | 'check' | 'download' | 'forward' | 'translate' | 'code' | 'telegram' | 'youtube' | 'x' | 'facebook' | 'github' | 'mail'
  | 'skip' | 'folder' | 'link' | 'terminal' | 'copy' | 'play' | 'sliders' | 'cpu' | 'cloud' | 'captions';

export interface IconProps { name: IconName; size?: number; title?: string; className?: string }
export declare function Icon(props: IconProps): React.ReactElement | null;

export interface SpinnerProps { label?: string; className?: string }
export declare function Spinner(props: SpinnerProps): React.ReactElement;

export declare function Ornament(props: { className?: string }): React.ReactElement;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  size?: 'sm';
  block?: boolean;
  icon?: IconName;
  iconEnd?: IconName;
  href?: string;
}
export declare function Button(props: ButtonProps): React.ReactElement;

export interface BadgeProps { tone?: 'success' | 'warning' | 'danger' | 'neutral'; icon?: IconName | null; className?: string; children?: React.ReactNode }
export declare function Badge(props: BadgeProps): React.ReactElement;

export interface NoticeProps { tone?: 'warning' | 'danger' | 'info' | 'success'; title?: string; icon?: IconName; className?: string; children?: React.ReactNode }
export declare function Notice(props: NoticeProps): React.ReactElement;

export interface ProgressBarProps { value?: number; max?: number; label?: string; meta?: React.ReactNode; tone?: 'danger'; className?: string }
export declare function ProgressBar(props: ProgressBarProps): React.ReactElement;

export interface StepsProps { steps: string[]; current: number; failed?: boolean; label?: string; className?: string }
export declare function Steps(props: StepsProps): React.ReactElement;

export interface DropzoneProps {
  title: string; hint?: string; noFile?: string; fileName?: string; accept?: string; multiple?: boolean; directory?: boolean;
  invalid?: boolean; disabled?: boolean; icon?: IconName; label?: string; className?: string; onFiles?: (files: File[]) => void;
}
export declare function Dropzone(props: DropzoneProps): React.ReactElement;

export interface CardProps extends React.HTMLAttributes<HTMLElement> { as?: keyof JSX.IntrinsicElements; compact?: boolean }
export declare function Card(props: CardProps): React.ReactElement;

export interface JobStatusProps {
  state?: 'waiting' | 'running' | 'done' | 'failed'; status: React.ReactNode; percent?: number; percentLabel?: string;
  keepOpen?: React.ReactNode; bare?: boolean; className?: string; children?: React.ReactNode;
}
export declare function JobStatus(props: JobStatusProps): React.ReactElement;

export interface Cue { start: string; end: string; text: string }
export interface CueListProps { cues: Cue[]; title?: string; maxHeight?: string; emptyLabel?: string; className?: string }
export declare function CueList(props: CueListProps): React.ReactElement;

export interface ToolRowProps { name: string; description: string; from?: string; to?: string; action: string; href?: string }
export declare function ToolRow(props: ToolRowProps): React.ReactElement;

export interface SiteHeaderProps {
  name: string; logoSrc?: string; href?: string; homeLabel?: string; languageLabel?: string; languageCode?: string;
  onLanguage?: () => void; actions?: React.ReactNode; className?: string;
}
export declare function SiteHeader(props: SiteHeaderProps): React.ReactElement;

export interface SiteFooterProps {
  name: string; text?: React.ReactNode; links?: { icon: IconName; label: string; href?: string }[]; linksLabel?: string;
  sourceLabel?: string; sourceHref?: string; className?: string;
}
export declare function SiteFooter(props: SiteFooterProps): React.ReactElement;

export interface HeroProps {
  title: React.ReactNode; lead?: React.ReactNode; variant?: 'home' | 'tool'; crumb?: string; crumbHref?: string;
  highlights?: { icon: IconName; label: string }[]; ornament?: boolean; className?: string;
}
export declare function Hero(props: HeroProps): React.ReactElement;

export interface FieldProps {
  label?: string; hint?: string; error?: string; as?: 'input' | 'select' | 'textarea'; mono?: boolean; id?: string; className?: string;
  children?: React.ReactNode; [attr: string]: unknown;
}
export declare function Field(props: FieldProps): React.ReactElement;

export interface SwitchProps { label: string; hint?: string; checked?: boolean; defaultChecked?: boolean; disabled?: boolean; onChange?: (checked: boolean) => void; className?: string }
export declare function Switch(props: SwitchProps): React.ReactElement;

export interface ChoiceOption { value: string; title: string; description?: string; icon?: IconName; badge?: string; disabled?: boolean }
export interface ChoiceCardsProps { legend?: string; name?: string; options: ChoiceOption[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; className?: string }
export declare function ChoiceCards(props: ChoiceCardsProps): React.ReactElement;

export interface FormatChipsProps {
  legend?: string; hint?: string; options: (string | { value: string; label: string })[]; value?: string[]; defaultValue?: string[];
  onChange?: (values: string[]) => void; className?: string;
}
export declare function FormatChips(props: FormatChipsProps): React.ReactElement;

export interface RunItemProps {
  title: string; position?: number; total?: number; className?: string; elapsed?: string; message?: string; percent?: number;
  state?: 'queued' | 'resolving' | 'downloading' | 'decoding' | 'fetching' | 'transcribing' | 'done' | 'skipped' | 'failed';
  chunks?: { done: number; total: number }; chunksLabel?: string;
}
export declare function RunItem(props: RunItemProps): React.ReactElement;

export interface RunSummaryProps {
  transcribed?: number; skipped?: number; failed?: number; exitCode?: 0 | 1 | 2 | 3 | 130; exitText?: string; label?: string;
  labels?: { transcribed?: string; skipped?: string; failed?: string; exit?: string }; className?: string;
}
export declare function RunSummary(props: RunSummaryProps): React.ReactElement;

export interface LogLine { time: string; level: 'info' | 'warn' | 'error' | 'debug'; text: string }
export interface LogPaneProps { lines: LogLine[]; label?: string; height?: string; className?: string }
export declare function LogPane(props: LogPaneProps): React.ReactElement;

export interface CommandPreviewProps { command: string; copyLabel?: string; copiedLabel?: string; className?: string }
export declare function CommandPreview(props: CommandPreviewProps): React.ReactElement;

declare global {
  interface Window {
    Tafrigh: {
      Icon: typeof Icon; Spinner: typeof Spinner; Ornament: typeof Ornament; Button: typeof Button; Badge: typeof Badge; Notice: typeof Notice;
      ProgressBar: typeof ProgressBar; Steps: typeof Steps; Dropzone: typeof Dropzone; Card: typeof Card; JobStatus: typeof JobStatus;
      CueList: typeof CueList; ToolRow: typeof ToolRow; SiteHeader: typeof SiteHeader; SiteFooter: typeof SiteFooter; Hero: typeof Hero;
      Field: typeof Field; Switch: typeof Switch; ChoiceCards: typeof ChoiceCards; FormatChips: typeof FormatChips; RunItem: typeof RunItem;
      RunSummary: typeof RunSummary; LogPane: typeof LogPane; CommandPreview: typeof CommandPreview;
    };
  }
}
