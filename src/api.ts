import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";

export type ToolsProgress = {
  step: number;
  steps: number;
  tool: "ytdlp" | "ffmpeg" | "deno";
  phase: "download" | "extract";
  received: number;
  total: number | null;
};

export function prepareTools(): Promise<void> {
  return invoke("prepare_tools");
}

export type AppUpdateProgress = {
  version: string;
  received: number;
  total: number | null;
};

/** When an update installs, the installer closes the app before this resolves. */
export function installAppUpdate(): Promise<boolean> {
  return invoke("install_app_update");
}

export function checkAppUpdate(): Promise<string | null> {
  return invoke("check_app_update");
}

/** Checks again and installs the newest release (it may be newer than the one shown) */
export function installAppUpdateNow(): Promise<boolean> {
  return invoke("install_app_update_now");
}

export function onAppUpdateProgress(handler: (progress: AppUpdateProgress) => void): Promise<UnlistenFn> {
  return listen<AppUpdateProgress>("app-update-progress", (event) => handler(event.payload));
}

export function onToolsProgress(handler: (progress: ToolsProgress) => void): Promise<UnlistenFn> {
  return listen<ToolsProgress>("tools-progress", (event) => handler(event.payload));
}

export type VideoCard = {
  id: string;
  url: string;
  title: string;
  channel: string | null;
  durationS: number | null;
  thumbnail: string;
};

export type Lookup = {
  kind: "video" | "playlist" | "search";
  title: string | null;
  items: VideoCard[];
  truncated: boolean;
  skipped: number;
  hasPlaylist: boolean;
};

export type SaveFormat = "audio" | "video";

export function lookup(input: string, wholePlaylist = false): Promise<Lookup> {
  return invoke("lookup", { input, wholePlaylist });
}

export type JobState = "queued" | "downloading" | "processing" | "updating" | "done" | "failed" | "canceled";

export type Job = {
  id: number;
  kind: "download" | "convert";
  /** Higher is newer; events may arrive out of order. */
  rev: number;
  videoId: string;
  url: string;
  title: string;
  format: SaveFormat;
  state: JobState;
  progress: number | null;
  outputPath: string | null;
  error: string | null;
};

export function enqueue(items: VideoCard[], format: SaveFormat, skipDone = false): Promise<number[]> {
  return invoke("enqueue", {
    items: items.map(({ id, url, title }) => ({ id, url, title })),
    format,
    skipDone,
  });
}

export function listJobs(): Promise<Job[]> {
  return invoke("list_jobs");
}

export function cancelJob(id: number): Promise<void> {
  return invoke("cancel_job", { id });
}

export function openFolder(id: number): Promise<void> {
  return invoke("open_folder", { id });
}

export function onJobUpdated(handler: (job: Job) => void): Promise<UnlistenFn> {
  return listen<Job>("job-updated", (event) => handler(event.payload));
}

export function diagnostics(id?: number): Promise<string> {
  return invoke("diagnostics", { id: id ?? null });
}

export function onLookupUpdating(handler: () => void): Promise<UnlistenFn> {
  return listen("lookup-updating", () => handler());
}

export function convertFiles(paths: string[], format: SaveFormat): Promise<number[]> {
  return invoke("convert_files", { paths, format });
}

export type AppSettings = {
  outputDir: string | null;
  fontSize: "large" | "xlarge";
  theme: "light" | "dark";
  language: "zh" | "en";
  oldFolderHintDismissed: boolean;
};

export type SettingsView = {
  settings: AppSettings;
  outputDir: string;
  oldFolder: string | null;
  appVersion: string;
  ytdlpVersion: string | null;
};

export function getSettings(): Promise<SettingsView> {
  return invoke("get_settings");
}

/** Only the fields that changed; `outputDir: ""` resets to the default folder. */
export type SettingsPatch = Partial<Omit<AppSettings, "outputDir">> & { outputDir?: string };

export function setSettings(patch: SettingsPatch): Promise<SettingsView> {
  return invoke("set_settings", { patch });
}

export function closePromptShown(): Promise<void> {
  return invoke("close_prompt_shown");
}

export function openOldFolder(): Promise<void> {
  return invoke("open_old_folder");
}

export function closeAnyway(): Promise<void> {
  return invoke("close_anyway");
}
