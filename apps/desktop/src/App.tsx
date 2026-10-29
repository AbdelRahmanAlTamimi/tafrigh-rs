import logo from "./assets/tafrigh-logo.svg";
import { useI18n } from "./i18n";
import { THEME_CHOICES, useTheme } from "./theme";
import { Card, Hero, SiteFooter, SiteHeader, Steps } from "./ui";

export function App() {
  const { language, setLanguage, t } = useI18n();
  const [theme, setTheme] = useTheme();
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
        <Hero variant="tool" title={t.newRun.title} lead={t.newRun.lead} />
        <section className="app-workspace">
          <div className="tf-container">
            <Card>
              <Steps label={t.stepsLabel} steps={t.steps} current={0} />
            </Card>
          </div>
        </section>
      </main>
      <SiteFooter name={t.appName} text={t.footerText} />
    </>
  );
}
