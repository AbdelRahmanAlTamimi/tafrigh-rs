import { openUrl } from "@tauri-apps/plugin-opener";
import { useCallback, useEffect, useReducer, useState } from "react";

import logo from "./assets/tafrigh-logo.svg";
import { useI18n } from "./i18n";
import { cancelRun, forgetWitTokens, startRun, witTokensSaved, type RunEvent, type RunReport } from "./ipc";
import { NewRun } from "./screens/NewRun";
import { Results } from "./screens/Results";
import { Run } from "./screens/Run";
import { applySettings, formSettings, saveSettings, type Settings } from "./settings";
import { emptyForm, toRequest, type FormState } from "./state/form";
import { applyEvent, initialRun, type RunState } from "./state/run";
import { THEME_CHOICES, useTheme } from "./theme";
import { SiteFooter, SiteHeader } from "./ui";

const SOURCE_URL = "https://github.com/ieasybooks/tafrigh-rs";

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

export function App({ settings }: { settings: Partial<Settings> }) {
  const { language, setLanguage, t } = useI18n();
  const [theme, setTheme] = useTheme(settings.theme);
  const nextTheme = THEME_CHOICES[(THEME_CHOICES.indexOf(theme) + 1) % THEME_CHOICES.length];

  const [screen, setScreen] = useState<Screen>("new");
  const [form, setForm] = useState<FormState>(() => {
    const saved = applySettings(emptyForm(), settings);
    // The backend the last run finished with is chosen again, unless it still needs setting up:
    // Wit waits until its tokens are known to be saved.
    return settings.lastBackend && settings.lastBackend !== "wit" ? { ...saved, transcriber: settings.lastBackend } : saved;
  });
  const [tokensSaved, setTokensSaved] = useState(false);
  const [keychainError, setKeychainError] = useState<string | null>(null);
  const [run, dispatch] = useReducer(reduceRun, undefined, initialRun);
  const [stopping, setStopping] = useState(false);
  const [report, setReport] = useState<RunReport | null>(null);
  const [rejected, setRejected] = useState<string | null>(null);

  const checkTokens = useCallback(
    () =>
      witTokensSaved().then(
        (saved) => {
          setTokensSaved(saved);
          setKeychainError(null);
          return saved;
        },
        (error: unknown) => {
          setKeychainError(String(error));
          return false;
        },
      ),
    [],
  );

  useEffect(() => {
    void checkTokens().then((saved) => {
      if (saved && settings.lastBackend === "wit") {
        setForm((current) => (current.transcriber === "" ? { ...current, transcriber: "wit" } : current));
      }
    });
  }, [checkTokens, settings.lastBackend]);

  useEffect(() => {
    const timer = setTimeout(() => void saveSettings(formSettings(form)), 500);
    return () => clearTimeout(timer);
  }, [form]);

  // Links open in the system browser, not in the app's window.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href^='http']") : null;
      if (!link) return;
      event.preventDefault();
      void openUrl(link.href).catch(() => undefined);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    void saveSettings({ language, theme });
  }, [language, theme]);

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
          // A run that got as far as items shows the backend works: choose it again next time.
          if ((finished.exitCode === 0 || finished.exitCode === 3) && form.transcriber !== "") {
            void saveSettings({ lastBackend: form.transcriber });
          }
        }
        // Typed Wit tokens were saved to the keychain when the run started; they are entered once.
        void checkTokens().then((saved) => saved && setForm((current) => ({ ...current, witTokens: "" })));
      });
  }, [form, checkTokens]);

  const forgetTokens = () => void forgetWitTokens().then(() => setTokensSaved(false), (error: unknown) => setKeychainError(String(error)));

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
        {screen === "new" && <NewRun
            form={form}
            setForm={setForm}
            rejected={rejected}
            tokensSaved={tokensSaved}
            keychainError={keychainError}
            onForgetTokens={forgetTokens}
            onStart={start}
          />}
        {screen === "run" && <Run form={form} state={run} stopping={stopping} onStop={stop} />}
        {screen === "results" && report && <Results report={report} outputDir={toRequest(form).outputDir} onAnother={() => setScreen("new")} />}
      </main>
      <SiteFooter name={t.appName} text={t.footerText} sourceLabel={t.sourceCode} sourceHref={SOURCE_URL} />
    </>
  );
}
