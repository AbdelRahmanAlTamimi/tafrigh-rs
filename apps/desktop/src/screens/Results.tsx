import { useState } from "react";

import { useI18n } from "../i18n";
import { openPath, readTranscript, type ItemResult, type RunReport, type Transcript } from "../ipc";
import { Badge, Button, Card, CueList, Hero, Icon, JobStatus, Notice, RunSummary, Spinner, Steps } from "../ui";

interface Props {
  report: RunReport;
  /** The output folder the person chose, when they chose one. */
  outputDir: string | undefined;
  onAnother: () => void;
}

/** Everything before the last path separator. */
function dirname(path: string): string {
  const cut = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
  return cut > 0 ? path.slice(0, cut) : path;
}

function basename(path: string): string {
  return path.slice(Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\")) + 1);
}

/** `srt` for `lecture.srt`, `words.srt` for `lecture.words.srt`. */
function suffix(path: string, id: string): string {
  const name = basename(path);
  return name.startsWith(`${id}.`) ? name.slice(id.length + 1) : (name.split(".").pop() ?? name);
}

export function Results({ report, outputDir, onAnother }: Props) {
  const { t } = useI18n();
  const text = t.results;
  const code = report.exitCode === 2 ? 1 : report.exitCode;
  const firstOutput = report.items.flatMap((item) => (item.status === "transcribed" ? item.outputs : []))[0];
  const folder = outputDir?.trim() || (firstOutput ? dirname(firstOutput) : undefined);

  return (
    <>
      <Hero variant="tool" title={text.title[code]} />
      <section className="app-workspace">
        <div className="tf-container">
          <Card>
            <Steps label={t.stepsLabel} steps={t.steps} current={2} failed={code === 1} />
            <JobStatus bare state={code === 0 || code === 3 ? "done" : "failed"} status={text.status[code]} />
            {report.error && (
              <Notice tone="danger">
                <p className="app-error-text" dir="ltr">
                  {report.error}
                </p>
              </Notice>
            )}
            <RunSummary
              transcribed={report.transcribed}
              skipped={report.skipped}
              failed={report.failed}
              exitCode={report.exitCode}
              exitText={text.exit[report.exitCode]}
              label={t.run.summaryLabel}
              labels={t.run.counts}
            />
            {folder && (
              <div className="app-actions">
                <Button icon="folder" onClick={() => void openPath(folder)}>
                  {text.openFolder}
                </Button>
              </div>
            )}
            {report.failedInputs.map((failed) => (
              <Notice key={failed.input} tone="danger" title={`${text.failedInput}: ${failed.input}`}>
                <p className="app-error-text" dir="ltr">
                  {failed.error}
                </p>
              </Notice>
            ))}
            {report.items.map((result) => (
              <ResultItem key={result.item.id} result={result} />
            ))}
            <div className="tf-form-actions">
              <Button variant="primary" onClick={onAnother}>
                {text.another}
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}

/** One item: its name, how it ended, a button per written file, and its transcript on request. */
function ResultItem({ result }: { result: ItemResult }) {
  const { t } = useI18n();
  const text = t.results;
  const [open, setOpen] = useState(false);
  const [transcript, setTranscript] = useState<Transcript | null | "failed" | "loading">(null);
  const { item } = result;

  const toggle = () => {
    setOpen(!open);
    if (!open && result.status === "transcribed" && transcript === null) {
      setTranscript("loading");
      readTranscript(result.outputs)
        .then(setTranscript)
        .catch(() => setTranscript("failed"));
    }
  };

  return (
    <div className="tf-stack">
      <div className="tf-result-heading">
        <p className="tf-result-name">
          <Icon name="transcript" size={20} />
          <span>{item.title ?? item.id}</span>
        </p>
        {result.status === "transcribed" && (
          <div className="tf-downloads">
            {result.outputs.map((output) => (
              <Button key={output} icon="download" onClick={() => void openPath(output)}>
                <bdi dir="ltr">{text.open(suffix(output, item.id).toUpperCase())}</bdi>
              </Button>
            ))}
          </div>
        )}
        {result.status === "skipped" && <Badge tone="neutral">{text.skipped}</Badge>}
      </div>
      {result.status === "failed" && (
        <Notice tone="danger" title={t.run.counts.failed}>
          <p className="app-error-text" dir="ltr">
            {result.error}
          </p>
        </Notice>
      )}
      {result.status === "transcribed" && (
        <>
          <div className="app-actions">
            <Button size="sm" aria-expanded={open} onClick={toggle}>
              {open ? text.hideTranscript : text.showTranscript}
            </Button>
          </div>
          {open && <TranscriptView transcript={transcript} />}
        </>
      )}
    </div>
  );
}

function TranscriptView({ transcript }: { transcript: Transcript | null | "failed" | "loading" }) {
  const { t } = useI18n();
  const text = t.results;
  if (transcript === "loading" || transcript === null) {
    return (
      <p className="app-actions">
        <Spinner label={text.reading} />
      </p>
    );
  }
  if (transcript === "failed") return <Notice tone="danger">{text.readFailed}</Notice>;
  if (transcript.cues.length > 0) return <CueList title={text.transcript} cues={transcript.cues} />;
  if (transcript.lines.length > 0) {
    return (
      <section>
        <h3 className="tf-transcript-title">{text.transcript}</h3>
        <ol className="tf-cues" role="list" tabIndex={0} aria-label={text.transcript}>
          {transcript.lines.map((line, i) => (
            <li key={i} className="tf-cue">
              <p className="tf-cue-text">{line}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }
  return <Notice tone="info">{text.noPreview}</Notice>;
}
