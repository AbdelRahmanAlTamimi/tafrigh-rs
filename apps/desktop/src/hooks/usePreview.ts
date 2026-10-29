import { useEffect, useState } from "react";

import { previewCommand } from "../ipc";
import { toRequest, type FormState } from "../state/form";

/** The command the form would run, kept in step with it. Empty until the app answers. */
export function usePreview(form: FormState): string {
  const [command, setCommand] = useState("");
  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => {
      previewCommand(toRequest(form))
        .then((text) => current && setCommand(text))
        .catch(() => current && setCommand(""));
    }, 120);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [form]);
  return command;
}
