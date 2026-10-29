import { useEffect, useState } from "react";

import { preflight, type ToolCheck } from "../ipc";
import { toRequest, type FormState } from "../state/form";

/** The programs the form needs that are missing or can't run. Empty until the app answers. */
export function usePreflight(form: FormState): ToolCheck[] {
  const [problems, setProblems] = useState<ToolCheck[]>([]);
  // Only what decides the programs: not every keystroke in an unrelated field.
  const { transcriber, inputs } = form;
  const { ffmpeg, ffprobe, ytDlp } = form.options;
  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => {
      preflight(toRequest(form))
        .then((checks) => current && setProblems(checks.filter((check) => check.status !== "ok")))
        .catch(() => current && setProblems([]));
    }, 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `form` is read through its parts above.
  }, [transcriber, inputs, ffmpeg, ffprobe, ytDlp]);
  return problems;
}
