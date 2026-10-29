import "@design-system/tokens.css";
import "@design-system/components/bundle.css";
import "./styles/app.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
import { I18nProvider } from "./i18n";
import { loadSettings } from "./settings";

if (import.meta.env.DEV) (await import("./devMock")).installDevMock();

const settings = await loadSettings();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider initial={settings.language}>
      <App settings={settings} />
    </I18nProvider>
  </StrictMode>,
);
