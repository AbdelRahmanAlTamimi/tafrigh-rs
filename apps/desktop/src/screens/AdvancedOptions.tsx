import type { ReactNode } from "react";

import { useI18n } from "../i18n";
import { pickFile, pickFolder } from "../native";
import { CHUNKING, DEFAULTS, type FormState } from "../state/form";
import { Button, Field, Switch } from "../ui";

type OptionKey = keyof FormState["options"];

/** `maxChunk` is shown as `--max-chunk`. */
function flag(key: string): string {
  return `--${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}

interface Props {
  form: FormState;
  update: (patch: Partial<FormState>) => void;
}

/** Segmentation, Wit tuning, yt-dlp and tool options, each with the CLI's default as its placeholder. */
export function AdvancedOptions({ form, update }: Props) {
  const { t } = useI18n();
  const labels = t.newRun.advanced;
  const backend = form.transcriber;
  const audio = backend === "wit" || backend === "cohere";
  const chunking = backend === "cohere" ? CHUNKING.cohere : CHUNKING.wit;

  const set = (key: OptionKey, value: string) => update({ options: { ...form.options, [key]: value } });
  const label = (key: string) => labels[key as keyof typeof labels] as string;

  const number = (key: OptionKey, placeholder = DEFAULTS[key]) => (
    <Field
      key={key}
      label={label(key)}
      hint={flag(key)}
      mono
      type="number"
      step="any"
      value={form.options[key]}
      placeholder={placeholder}
      onChange={(event: React.ChangeEvent<HTMLInputElement>) => set(key, event.target.value)}
    />
  );
  const text = (key: OptionKey) => (
    <Field
      key={key}
      label={label(key)}
      hint={flag(key)}
      mono
      value={form.options[key]}
      placeholder={DEFAULTS[key]}
      onChange={(event: React.ChangeEvent<HTMLInputElement>) => set(key, event.target.value)}
    />
  );
  const choice = (key: OptionKey, values: string[]) => (
    <Field
      key={key}
      as="select"
      label={label(key)}
      hint={flag(key)}
      value={form.options[key]}
      onChange={(event: React.ChangeEvent<HTMLSelectElement>) => set(key, event.target.value)}
    >
      <option value="">{DEFAULTS[key]}</option>
      {values
        .filter((value) => value !== DEFAULTS[key])
        .map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
    </Field>
  );
  const path = (key: OptionKey, pick: () => Promise<string | null>) => (
    <div key={key} className="app-field-row">
      <Field
        label={label(key)}
        hint={flag(key)}
        mono
        value={form.options[key]}
        placeholder={DEFAULTS[key]}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => set(key, event.target.value)}
      />
      <Button
        size="sm"
        icon={pick === pickFile ? "upload" : "folder"}
        onClick={() => void pick().then((chosen) => chosen && set(key, chosen))}
      >
        {labels.choose}
      </Button>
    </div>
  );

  const group = (title: string, children: ReactNode) => (
    <fieldset className="tf-fieldset">
      <legend className="tf-legend">{title}</legend>
      <div className="tf-stack">{children}</div>
    </fieldset>
  );

  return (
    <div className="tf-stack">
      <p className="tf-hint">{labels.defaultHint}</p>
      {group(
        labels.groups.output,
        <>
          {number("minWords")}
          {number("sample")}
          <Switch
            label={labels.keepUncompacted}
            hint="--keep-uncompacted"
            checked={form.keepUncompacted}
            onChange={(keepUncompacted) => update({ keepUncompacted })}
          />
        </>,
      )}
      {audio &&
        group(
          labels.groups.segmentation,
          <>
            {choice("vad", ["silero", "none"])}
            {number("maxChunk", chunking.maxChunk)}
            <Switch
              label={labels.merge}
              hint="--merge"
              checked={form.merge ?? chunking.merge}
              onChange={(merge) => update({ merge })}
            />
            {number("vadThreshold")}
            {number("minSpeechMs")}
            {number("minSilenceMs")}
            {number("speechPadMs")}
            {number("pad")}
            {number("padNoise", "")}
            {backend === "wit" && number("resendGaps")}
            {choice("onChunkError", ["abort", "skip"])}
          </>,
        )}
      {backend === "wit" &&
        group(
          labels.groups.wit,
          <>
            {number("witRps")}
            {number("witConcurrency", "")}
            {number("witAttempts")}
            {number("witMaxAudio", "")}
            {choice("witEndpoint", ["dictation", "speech"])}
            {choice("witAudio", ["opus", "wav"])}
            {text("witApiUrl")}
            {text("witApiVersion")}
          </>,
        )}
      {backend === "cohere" && group(labels.groups.models, path("modelDir", pickFolder))}
      {group(
        labels.groups.tools,
        <>
          {text("ytDlpArgs")}
          {path("downloadDir", pickFolder)}
          <Switch
            label={labels.saveMetadata}
            hint="--save-metadata"
            checked={form.saveMetadata}
            onChange={(saveMetadata) => update({ saveMetadata })}
          />
          {path("ytDlp", pickFile)}
          {audio && path("ffmpeg", pickFile)}
          {audio && path("ffprobe", pickFile)}
        </>,
      )}
      {group(
        labels.groups.logs,
        <Field
          as="select"
          label={labels.verbose}
          hint="-v"
          value={String(form.verbose)}
          onChange={(event: React.ChangeEvent<HTMLSelectElement>) =>
            update({ verbose: Number(event.target.value) as FormState["verbose"] })
          }
        >
          <option value="0">{labels.verboseNormal}</option>
          <option value="1">{labels.verboseDebug}</option>
          <option value="2">{labels.verboseTrace}</option>
        </Field>,
      )}
    </div>
  );
}
