// Settings that are not secret, kept between runs with Tauri's store plugin. Wit tokens are not
// among them: they live in the system keychain.

import { load } from "@tauri-apps/plugin-store";

import type { Language } from "./i18n";
import type { Transcriber } from "./ipc";
import type { FormState } from "./state/form";
import type { ThemeChoice } from "./theme";

export interface Settings {
  language: Language;
  theme: ThemeChoice;
  /** The last backend a run finished with; it is chosen again when it is set up. */
  lastBackend: Transcriber;
  formats: string[];
  recursive: boolean;
  skipExisting: boolean;
  words: boolean;
  outputDir: string;
  outputMode: FormState["outputMode"];
  model: string;
  device: string;
}

const FILE = "settings.json";

/** The settings saved before. Any that can't be read are left out, never an error. */
export async function loadSettings(): Promise<Partial<Settings>> {
  try {
    const store = await load(FILE);
    const entries = await store.entries<unknown>();
    return Object.fromEntries(entries) as Partial<Settings>;
  } catch {
    return {};
  }
}

/** Saves the settings given; the others stay as they were. A failure is not worth stopping for. */
export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  try {
    const store = await load(FILE);
    for (const [key, value] of Object.entries(settings)) await store.set(key, value);
    await store.save();
  } catch {
    // Settings only save convenience.
  }
}

/** The form fields that are saved, as settings. */
export function formSettings(form: FormState): Partial<Settings> {
  return {
    formats: form.formats,
    recursive: form.recursive,
    skipExisting: form.skipExisting,
    words: form.words,
    outputDir: form.outputDir,
    outputMode: form.outputMode,
    model: form.options.model,
    device: form.options.device,
  };
}

/** The form with the saved settings applied. */
export function applySettings(form: FormState, settings: Partial<Settings>): FormState {
  return {
    ...form,
    formats: settings.formats ?? form.formats,
    recursive: settings.recursive ?? form.recursive,
    skipExisting: settings.skipExisting ?? form.skipExisting,
    words: settings.words ?? form.words,
    outputDir: settings.outputDir ?? form.outputDir,
    outputMode: settings.outputMode ?? form.outputMode,
    options: {
      ...form.options,
      model: settings.model ?? form.options.model,
      device: settings.device ?? form.options.device,
    },
  };
}
