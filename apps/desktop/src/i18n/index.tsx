import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { ar } from "./ar";
import type { Strings } from "./en";
import { en } from "./en";

export type Language = "ar" | "en";

const STRINGS: Record<Language, Strings> = { ar, en };

interface I18n {
  language: Language;
  t: Strings;
  setLanguage: (language: Language) => void;
}

const I18nContext = createContext<I18n | null>(null);

/** Arabic is the default language. `<html lang dir>` follows the language. */
export function I18nProvider({ children, initial = "ar" }: { children: ReactNode; initial?: Language }) {
  const [language, setLanguage] = useState<Language>(initial);
  const value = useMemo(() => ({ language, t: STRINGS[language], setLanguage }), [language]);
  useEffect(() => {
    document.documentElement.lang = value.t.lang;
    document.documentElement.dir = value.t.dir;
    document.title = value.t.appName;
  }, [value]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n needs an I18nProvider");
  return value;
}

/** The locale for numbers: Arabic text gets Arabic-Indic digits, as the design system asks. */
export function numberLocale(language: Language): string {
  return language === "ar" ? "ar-u-nu-arab" : "en";
}
