import { useEffect, useState } from "react";

import { isUrl, watchDrops } from "../native";

/** Files dropped on the window and links pasted into it are added as inputs. */
export function useInputSources(add: (inputs: string[]) => void): { over: boolean } {
  const [over, setOver] = useState(false);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    watchDrops(setOver, add)
      .then((unlisten) => (gone ? unlisten() : (stop = unlisten)))
      // Outside the app there is no drag and drop to watch.
      .catch(() => undefined);
    return () => {
      gone = true;
      stop?.();
    };
  }, [add]);
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const target = event.target;
      // A link pasted into a field belongs to that field.
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      const text = event.clipboardData?.getData("text") ?? "";
      const links = text.split(/\s+/).filter(isUrl);
      if (links.length > 0) add(links);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [add]);
  return { over };
}
