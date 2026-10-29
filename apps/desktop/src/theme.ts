import { useEffect, useState } from "react";

export type ThemeChoice = "system" | "light" | "dark";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Sets `data-theme` on `<html>`: the manual choice, or the OS setting while it follows the system. */
export function useTheme(initial: ThemeChoice = "system"): [ThemeChoice, (choice: ThemeChoice) => void] {
  const [choice, setChoice] = useState<ThemeChoice>(initial);
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const apply = () => {
      document.documentElement.dataset.theme = choice === "system" ? (media.matches ? "dark" : "light") : choice;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [choice]);
  return [choice, setChoice];
}

export const THEME_CHOICES: ThemeChoice[] = ["system", "light", "dark"];
