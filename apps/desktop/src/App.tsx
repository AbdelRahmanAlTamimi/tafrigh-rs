import logo from "./assets/tafrigh-logo.svg";
import { useState } from "react";

import { useI18n } from "./i18n";
import { THEME_CHOICES, useTheme } from "./theme";
import { NewRun } from "./screens/NewRun";
import { emptyForm, type FormState } from "./state/form";
import { SiteFooter, SiteHeader } from "./ui";

export function App() {
  const { language, setLanguage, t } = useI18n();
  const [theme, setTheme] = useTheme();
  const [form, setForm] = useState<FormState>(emptyForm);
  const nextTheme = THEME_CHOICES[(THEME_CHOICES.indexOf(theme) + 1) % THEME_CHOICES.length];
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
        <NewRun form={form} setForm={(update) => setForm(update)} rejected={null} onStart={() => undefined} />
      </main>
      <SiteFooter name={t.appName} text={t.footerText} />
    </>
  );
}
