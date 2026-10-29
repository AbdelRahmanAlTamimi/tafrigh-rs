import { useCallback, useReducer, useState } from "react";

import logo from "./assets/tafrigh-logo.svg";
import { useI18n } from "./i18n";
import { cancelRun, startRun, type RunEvent, type RunReport } from "./ipc";
import { NewRun } from "./screens/NewRun";
import { Results } from "./screens/Results";
import { Run } from "./screens/Run";
import { emptyForm, toRequest, type FormState } from "./state/form";
import { applyEvent, initialRun, type RunState } from "./state/run";
import { THEME_CHOICES, useTheme } from "./theme";
import { SiteFooter, SiteHeader } from "./ui";

type Screen = "new" | "run" | "results";

type RunAction = { event: RunEvent; now: number } | "reset";

function reduceRun(state: RunState, action: RunAction): RunState {
  return action === "reset" ? initialRun() : applyEvent(state, action.event, action.now);
}

/** A report for a run that could not even start, such as when another run is going. */
function failedToStart(error: unknown): RunReport {
  return {
    items: [],
    failedInputs: [],
    transcribed: 0,
    skipped: 0,
    failed: 0,
    exitCode: 1,
    error: String(error),
  };
}

export function App() {
  const { language, setLanguage, t } = useI18n();
  const [theme, setTheme] = useTheme();
  const nextTheme = THEME_CHOICES[(THEME_CHOICES.indexOf(theme) + 1) % THEME_CHOICES.length];

  const [screen, setScreen] = useState<Screen>("new");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [run, dispatch] = useReducer(reduceRun, undefined, initialRun);
  const [stopping, setStopping] = useState(false);
  const [report, setReport] = useState<RunReport | null>(null);
  const [rejected, setRejected] = useState<string | null>(null);

  const start = useCallback(() => {
    setRejected(null);
    setStopping(false);
    dispatch("reset");
    setScreen("run");
    startRun(toRequest(form), (event) => dispatch({ event, now: Date.now() }))
      .catch(failedToStart)
      .then((finished) => {
        // Options the CLI refused never started a run: go back to fix them.
        if (finished.exitCode === 2) {
          setRejected(finished.error);
          setScreen("new");
        } else {
          setReport(finished);
          setScreen("results");
        }
      });
  }, [form]);

  const stop = () => {
    setStopping(true);
    void cancelRun();
  };

  return (
    <>
      <SiteHeader
        name={t.appName}
        logoSrc={logo}
        homeLabel={t.appName}
        languageLabel={t.languageSwitchLabel}
        languageCode={t.languageSwitchCode}
        onLanguage={() => setLanguage(language === "ar" ? "en" : "ar")}
        actions={
          <button type="button" className="tf-pill" onClick={() => setTheme(nextTheme)} aria-label={t.theme.label}>
            <span>{t.theme[theme]}</span>
          </button>
        }
      />
      <main>
        {screen === "new" && <NewRun form={form} setForm={setForm} rejected={rejected} onStart={start} />}
        {screen === "run" && <Run form={form} state={run} stopping={stopping} onStop={stop} />}
        {screen === "results" && report && <Results report={report} outputDir={toRequest(form).outputDir} onAnother={() => setScreen("new")} />}
      </main>
      <SiteFooter name={t.appName} text={t.footerText} />
    </>
  );
}
