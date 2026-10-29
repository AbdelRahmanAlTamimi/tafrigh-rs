// Native dialogs and drag and drop. A webview gives no file paths, so these go through Tauri.

import { open } from "@tauri-apps/plugin-dialog";
import { getCurrentWebview } from "@tauri-apps/api/webview";

/** Paths picked in the native dialog; empty when it is cancelled. */
export async function pickFiles(): Promise<string[]> {
  const picked = await open({ multiple: true, directory: false });
  return picked ?? [];
}

export async function pickFolders(): Promise<string[]> {
  const picked = await open({ multiple: true, directory: true });
  return picked ?? [];
}

export async function pickFolder(): Promise<string | null> {
  return open({ multiple: false, directory: true });
}

export async function pickFile(): Promise<string | null> {
  return open({ multiple: false, directory: false });
}

/** Calls `onOver` while files are dragged over the window and `onDrop` with their paths when dropped. */
export async function watchDrops(onOver: (over: boolean) => void, onDrop: (paths: string[]) => void): Promise<() => void> {
  return getCurrentWebview().onDragDropEvent(({ payload }) => {
    if (payload.type === "enter" || payload.type === "over") onOver(true);
    else onOver(false);
    if (payload.type === "drop") onDrop(payload.paths);
  });
}

/** Whether pasted text is a link to add as an input. */
export function isUrl(text: string): boolean {
  return /^https?:\/\/\S+$/i.test(text.trim());
}
