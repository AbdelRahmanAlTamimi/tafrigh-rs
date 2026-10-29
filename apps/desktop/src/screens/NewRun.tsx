import { useCallback, useEffect, useState } from "react";

import { useInputSources } from "../hooks/useInputs";
import { usePreflight } from "../hooks/usePreflight";
import { usePreview } from "../hooks/usePreview";
import { useI18n } from "../i18n";
import type { ToolCheck } from "../ipc";
import { pickFiles, pickFolder, pickFolders } from "../native";
import { COHERE_MODELS, FORMATS, type FormState } from "../state/form";
import {
  Button,
  Card,
  ChoiceCards,
  CommandPreview,
  Dropzone,
  Field,
  FormatChips,
  Hero,
  Notice,
  Steps,
  Switch,
} from "../ui";
import { AdvancedOptions } from "./AdvancedOptions";

interface Props {
  form: FormState;
  setForm: (update: (form: FormState) => FormState) => void;
  /** What the CLI said about the options of the run that was just refused. */
  rejected: string | null;
  /** Whether Wit tokens are in the system keychain, and why that is unknown if it is. */
  tokensSaved: boolean;
  keychainError: string | null;
  onForgetTokens: () => void;
  onStart: () => void;
}

export function NewRun({ form, setForm, rejected, tokensSaved, keychainError, onForgetTokens, onStart }: Props) {
  const { t } = useI18n();
  const text = t.newRun;
  const [link, setLink] = useState("");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const command = usePreview(form);
  const missing = usePreflight(form);
  // Problems found at "Start" are out of date once the form changes.
  useEffect(() => setProblems([]), [form]);

  const update = useCallback((patch: Partial<FormState>) => setForm((current) => ({ ...current, ...patch })), [setForm]);
  const addInputs = useCallback(
    (added: string[]) =>
      setForm((current) => ({ ...current, inputs: [...new Set([...current.inputs, ...added])] })),
    [setForm],
  );
  const { over } = useInputSources(addInputs);

  const addLink = () => {
    if (link.trim()) addInputs([link.trim()]);
    setLink("");
  };

  const start = () => {
    const found = [
      form.inputs.length === 0 && text.problems.noInputs,
      form.transcriber === "" && text.problems.noBackend,
      form.transcriber === "wit" && !tokensSaved && form.witTokens.trim() === "" && text.problems.noTokens,
      form.formats.length === 0 && text.problems.noFormats,
    ].filter((problem): problem is string => Boolean(problem));
    setProblems(found);
    if (found.length === 0) onStart();
  };

  const required = missing.filter((check) => check.tool !== "ffprobe");
  const optional = missing.filter((check) => check.tool === "ffprobe");
  const describeCheck = (check: ToolCheck) =>
    check.status === "notFound"
      ? text.preflight.notFound(check.program)
      : check.status === "notExecutable"
        ? text.preflight.notExecutable(check.program)
        : text.preflight.failed(check.program, check.detail ?? "");
  const fix = (check: ToolCheck) =>
    ({ ffmpeg: text.preflight.ffmpeg, ffprobe: text.preflight.ffprobe, "yt-dlp": text.preflight.ytDlp, qjs: text.preflight.qjs })[
      check.tool
    ];

  const { transcriber } = form;
  const setOption = (key: keyof FormState["options"], value: string) =>
    update({ options: { ...form.options, [key]: value } });

  return (
    <>
      <Hero variant="tool" title={text.title} lead={text.lead} />
      <section className="app-workspace">
        <div className="tf-container">
          <Card>
            <Steps label={t.stepsLabel} steps={t.steps} current={0} />

            <Dropzone
              title={text.dropzone.title}
              hint={text.dropzone.hint}
              noFile={text.dropzone.noFile}
              fileName={form.inputs.length > 0 ? text.dropzone.chosen(form.inputs.length) : undefined}
              over={over}
              onPick={() => void pickFiles().then(addInputs)}
            />
            <div className="app-actions">
              <Button size="sm" icon="folder" onClick={() => void pickFolders().then(addInputs)}>
                {text.dropzone.chooseFolder}
              </Button>
            </div>
            {form.inputs.length > 0 && (
              <ul className="app-inputs" role="list" aria-label={text.dropzone.chosenLabel}>
                {form.inputs.map((input) => (
                  <li key={input}>
                    <span dir="ltr">{input}</span>
                    <Button
                      size="sm"
                      aria-label={`${text.dropzone.remove}: ${input}`}
                      onClick={() => update({ inputs: form.inputs.filter((other) => other !== input) })}
                    >
                      {text.dropzone.remove}
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            <div className="app-field-row">
              <Field
                label={text.link.label}
                hint={text.link.hint}
                placeholder={text.link.placeholder}
                mono
                value={link}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => setLink(event.target.value)}
                onKeyDown={(event: React.KeyboardEvent) => event.key === "Enter" && addLink()}
              />
              <Button size="sm" icon="link" onClick={addLink} disabled={!link.trim()}>
                {text.link.add}
              </Button>
            </div>

            <ChoiceCards
              legend={text.transcriber.legend}
              name="transcriber"
              value={transcriber}
              onChange={(value) => update({ transcriber: value as FormState["transcriber"] })}
              options={[
                { value: "wit", icon: "cloud", ...text.transcriber.wit },
                { value: "cohere", icon: "cpu", ...text.transcriber.cohere },
                { value: "youtube", icon: "captions", ...text.transcriber.youtube },
              ]}
            />

            {transcriber === "wit" && (
              <>
                <Field
                  label={text.wit.tokens}
                  hint={tokensSaved && form.witTokens === "" ? text.wit.savedHint : text.wit.tokensHint}
                  mono
                  type="password"
                  autoComplete="off"
                  placeholder={tokensSaved ? text.wit.savedPlaceholder : "TOKEN_A,TOKEN_B"}
                  value={form.witTokens}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) => update({ witTokens: event.target.value })}
                />
                {tokensSaved && (
                  <div className="app-actions">
                    <Button size="sm" onClick={onForgetTokens}>
                      {text.wit.forget}
                    </Button>
                  </div>
                )}
                {keychainError && (
                  <Notice tone="danger" title={text.problems.keychain}>
                    <p className="app-error-text" dir="ltr">
                      {keychainError}
                    </p>
                  </Notice>
                )}
                <Field
                  label={text.wit.language}
                  hint={text.wit.languageHint}
                  mono
                  placeholder="ar"
                  value={form.language}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) => update({ language: event.target.value })}
                />
              </>
            )}
            {transcriber === "youtube" && (
              <Field
                label={text.youtube.language}
                hint={text.youtube.languageHint}
                mono
                placeholder="ar"
                value={form.language}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => update({ language: event.target.value })}
              />
            )}
            {transcriber === "cohere" && (
              <>
                <Field
                  label={text.cohere.model}
                  hint={text.cohere.modelHint}
                  mono
                  list="cohere-models"
                  placeholder="q8_0"
                  value={form.options.model}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) => setOption("model", event.target.value)}
                />
                <datalist id="cohere-models">
                  {COHERE_MODELS.map((model) => (
                    <option key={model} value={model} />
                  ))}
                </datalist>
                <Field
                  label={text.cohere.device}
                  hint={text.cohere.deviceHint}
                  mono
                  list="cohere-devices"
                  placeholder="auto"
                  value={form.options.device}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) => setOption("device", event.target.value)}
                />
                <datalist id="cohere-devices">
                  {["auto", "cpu", "gpu", "gpu:0"].map((device) => (
                    <option key={device} value={device} />
                  ))}
                </datalist>
                <Field
                  as="select"
                  label={text.cohere.language}
                  hint={text.cohere.languageHint}
                  value={form.language}
                  onChange={(event: React.ChangeEvent<HTMLSelectElement>) => update({ language: event.target.value })}
                >
                  <option value="">{text.cohere.ar}</option>
                  <option value="en">{text.cohere.en}</option>
                </Field>
              </>
            )}

            <FormatChips
              legend={text.formats.legend}
              hint={text.formats.hint}
              options={[...FORMATS]}
              value={form.formats}
              onChange={(formats) => update({ formats })}
            />

            <div className="tf-stack">
              {transcriber !== "youtube" && (
                <Switch
                  label={text.recursive.label}
                  hint={text.recursive.hint}
                  checked={form.recursive}
                  onChange={(recursive) => update({ recursive })}
                />
              )}
              <Switch
                label={text.skipExisting.label}
                hint={text.skipExisting.hint}
                checked={form.skipExisting}
                onChange={(skipExisting) => update({ skipExisting })}
              />
              {transcriber !== "cohere" && (
                <Switch
                  label={text.words.label}
                  hint={text.words.hint}
                  checked={form.words}
                  onChange={(words) => update({ words })}
                />
              )}
            </div>

            <div className="app-field-row">
              <Field
                label={text.output.folder}
                hint={text.output.folderHint}
                value={form.outputDir}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => update({ outputDir: event.target.value })}
              />
              <Button
                size="sm"
                icon="folder"
                onClick={() => void pickFolder().then((chosen) => chosen && update({ outputDir: chosen }))}
              >
                {text.output.choose}
              </Button>
            </div>
            {form.outputDir.trim() !== "" && (
              <ChoiceCards
                legend={text.output.layout}
                name="output-mode"
                value={form.outputMode}
                onChange={(outputMode) => update({ outputMode: outputMode as FormState["outputMode"] })}
                options={[
                  { value: "tree-to-tree", icon: "folder", ...text.output.tree },
                  { value: "flat", icon: "folder", ...text.output.flat },
                ]}
              />
            )}

            <div className="tf-stack">
              <div className="app-actions">
                <Button
                  icon="sliders"
                  aria-expanded={advancedOpen}
                  aria-controls="advanced-options"
                  onClick={() => setAdvancedOpen(!advancedOpen)}
                >
                  {text.advanced.toggle}
                </Button>
              </div>
              {advancedOpen && (
                <div id="advanced-options">
                  <AdvancedOptions form={form} update={update} />
                </div>
              )}
            </div>

            {command && (
              <CommandPreview command={command} copyLabel={text.preview.copy} copiedLabel={text.preview.copied} />
            )}

            {required.length > 0 && (
              <Notice tone="warning" title={text.preflight.title}>
                {required.map((check) => (
                  <p key={check.tool}>
                    {describeCheck(check)} {fix(check)}
                  </p>
                ))}
              </Notice>
            )}
            {optional.length > 0 && (
              <Notice tone="info" title={text.preflight.infoTitle}>
                {optional.map((check) => (
                  <p key={check.tool}>
                    {describeCheck(check)} {fix(check)}
                  </p>
                ))}
              </Notice>
            )}
            {rejected && (
              <Notice tone="danger" title={text.problems.invalid}>
                <p className="app-error-text" dir="ltr">
                  {rejected}
                </p>
              </Notice>
            )}
            {problems.length > 0 && (
              <Notice tone="danger">
                {problems.map((problem) => (
                  <p key={problem}>{problem}</p>
                ))}
              </Notice>
            )}

            <div className="tf-form-actions">
              <Button variant="primary" icon="play" onClick={start}>
                {text.start}
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}
