import { useState } from "react";

import { useNow } from "../hooks/useNow";
import { numberLocale, useI18n } from "../i18n";
import type { FormState } from "../state/form";
import { FORMATS } from "../state/form";
import { clock, counts, current, overallPercent, type ItemState, type RunState } from "../state/run";
import { Button, Card, Hero, JobStatus, LogPane, ProgressBar, RunItem, RunSummary, Steps } from "../ui";

interface Props {
  form: FormState;
  state: RunState;
  stopping: boolean;
  onStop: () => void;
}

function gigabytes(bytes: number): string {
  return `${(bytes / 1e9).toFixed(2)} GB`;
}

export function Run({ form, state, stopping, onStop }: Props) {
  const { language, t } = useI18n();
  const text = t.run;
  const now = useNow(true);
  const [logOpen, setLogOpen] = useState(false);
  const percent = new Intl.NumberFormat(numberLocale(language), { style: "percent" });

  const working = current(state);
  const overall = overallPercent(state);
  const status = state.resolving
    ? text.status.resolving(state.resolving)
    : state.download
      ? text.status.downloadingModel
      : working
        ? text.status.running(working.position, working.total)
        : state.items.length === 0
          ? text.status.starting
          : text.status.working;

  const message = (item: ItemState): string => {
    switch (item.state) {
      case "done":
        return text.item.done(item.segments ?? 0);
      case "skipped":
        return text.item.skipped;
      case "failed":
        return text.item.failed(item.error ?? "");
      case "transcribing": {
        const chunks = `${item.chunks.done}/${item.chunks.total} ${text.item.chunks}`;
        const decoding = !item.segmented && item.duration;
        return decoding
          ? `${chunks} · ${text.item.decoded(percent.format(Math.min(1, item.decoded / item.duration!)))}`
          : chunks;
      }
      case "decoding":
        return item.duration
          ? `${text.item.decoding} · ${percent.format(Math.min(1, item.decoded / item.duration))}`
          : text.item.decoding;
      default:
        return text.item[item.state];
    }
  };

  const backend = t.newRun.transcriber[form.transcriber || "wit"].title;
  const formats = form.formats.length === FORMATS.length ? text.allFormats : form.formats.join(", ");
  const lead = [text.inputs(form.inputs.length, form.inputs[0] ?? ""), backend, formats].join(" · ");

  return (
    <>
      <Hero variant="tool" title={text.title} lead={<bdi>{lead}</bdi>} />
      <section className="app-workspace">
        <div className="tf-container">
          <Card>
            <Steps label={t.stepsLabel} steps={t.steps} current={1} />
            <JobStatus
              bare
              state="running"
              status={stopping ? text.stopping : status}
              percent={overall}
              percentLabel={overall === undefined ? undefined : percent.format(overall / 100)}
              keepOpen={text.keepOpen}
            />
            {state.download && (
              <ProgressBar
                label={text.download}
                value={state.download.downloaded}
                max={state.download.total}
                meta={
                  <bdi dir="ltr">
                    {gigabytes(state.download.downloaded)} / {gigabytes(state.download.total)}
                  </bdi>
                }
              />
            )}
            {state.items.length > 0 && (
              <ul className="tf-runlist" role="list">
                {state.items.map((item) => (
                  <RunItem
                    key={item.id}
                    state={item.state}
                    title={item.title}
                    position={item.total > 0 ? item.position : undefined}
                    total={item.total > 0 ? item.total : undefined}
                    chunks={item.state === "transcribing" ? item.chunks : undefined}
                    message={message(item)}
                    elapsed={
                      item.state === "failed" && item.total === 0
                        ? undefined
                        : clock(((item.endedAt ?? now) - item.startedAt) / 1000)
                    }
                  />
                ))}
              </ul>
            )}
            <RunSummary {...counts(state)} label={text.summaryLabel} labels={text.counts} />
            <div className="tf-stack">
              <div className="app-actions">
                <Button
                  size="sm"
                  aria-expanded={logOpen}
                  aria-controls="run-log"
                  onClick={() => setLogOpen(!logOpen)}
                >
                  {logOpen ? text.log.hide : text.log.show}
                </Button>
              </div>
              {logOpen && (
                <div id="run-log" dir="ltr">
                  <LogPane label={text.log.label} height="18rem" lines={state.logs} />
                </div>
              )}
            </div>
            <div className="tf-form-actions">
              <Button onClick={onStop} disabled={stopping}>
                {stopping ? text.stopping : text.stop}
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}
