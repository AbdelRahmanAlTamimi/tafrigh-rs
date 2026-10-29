import { useI18n } from "../i18n";
import type { RunReport } from "../ipc";
import { Button, Card, Hero, Notice, RunSummary, Steps } from "../ui";

interface Props {
  report: RunReport;
  onAnother: () => void;
}

export function Results({ report, onAnother }: Props) {
  const { t } = useI18n();
  const text = t.results;
  return (
    <>
      <Hero variant="tool" title={text.title} />
      <section className="app-workspace">
        <div className="tf-container">
          <Card>
            <Steps label={t.stepsLabel} steps={t.steps} current={2} />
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
