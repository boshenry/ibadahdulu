import type Database from "better-sqlite3";
import type { AppSettings, UpdateAppSettingsInput } from "../../shared/types.js";
import { getDefaultPrayerNotes } from "../../shared/ibadahContent.js";

const MINIMIZE_TO_TRAY_KEY = "minimize_to_tray";
const LAUNCH_ON_STARTUP_KEY = "launch_on_startup";
const PRAYER_NOTES_KEY = "prayer_notes";
const PRAYER_GUIDES_KEY = "prayer_guides";

export class AppSettingsService {
  constructor(private readonly db: Database.Database) {}

  getSettings(): AppSettings {
    return {
      minimizeToTray: this.getBoolean(MINIMIZE_TO_TRAY_KEY, true),
      launchOnStartup: this.getBoolean(LAUNCH_ON_STARTUP_KEY, false),
      prayerNotes: this.getPrayerNotes(),
      prayerGuides: this.getPrayerGuides()
    };
  }

  updateSettings(input: UpdateAppSettingsInput): AppSettings {
    this.setValue(MINIMIZE_TO_TRAY_KEY, input.minimizeToTray ? "true" : "false");
    this.setValue(LAUNCH_ON_STARTUP_KEY, input.launchOnStartup ? "true" : "false");
    this.setValue(PRAYER_NOTES_KEY, JSON.stringify(sanitizePrayerNotes(input.prayerNotes)));
    this.setValue(PRAYER_GUIDES_KEY, JSON.stringify(sanitizePrayerGuides(input.prayerGuides)));
    return this.getSettings();
  }

  getPrayerNotes(): Record<string, string> {
    const defaults = getDefaultPrayerNotes();
    const raw = this.getValue(PRAYER_NOTES_KEY);
    if (!raw) return defaults;

    try {
      const parsed = JSON.parse(raw) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return defaults;
      return { ...defaults, ...sanitizePrayerNotes(parsed as Record<string, unknown>) };
    } catch {
      return defaults;
    }
  }

  getPrayerGuides(): AppSettings["prayerGuides"] {
    const raw = this.getValue(PRAYER_GUIDES_KEY);
    if (!raw) return {};

    try {
      const parsed = JSON.parse(raw) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      return sanitizePrayerGuides(parsed as Record<string, unknown>);
    } catch {
      return {};
    }
  }

  getMinimizeToTray(): boolean {
    return this.getBoolean(MINIMIZE_TO_TRAY_KEY, true);
  }

  private getBoolean(key: string, fallback: boolean): boolean {
    const value = this.getValue(key);
    if (value === "true") return true;
    if (value === "false") return false;
    return fallback;
  }

  private getValue(key: string): string | null {
    const row = this.db.prepare("SELECT value FROM app_settings WHERE key = ? LIMIT 1").get(key) as { value: string } | undefined;
    return row?.value ?? null;
  }

  private setValue(key: string, value: string): void {
    this.db.prepare(`
INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
`).run(key, value, new Date().toISOString());
  }
}

function sanitizePrayerNotes(notes: Record<string, unknown>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(notes)) {
    if (!/^[a-z0-9_]+$/.test(key)) continue;
    if (typeof value !== "string") continue;
    result[key] = value.slice(0, 1200);
  }
  return result;
}

function sanitizePrayerGuides(guides: Record<string, unknown>): AppSettings["prayerGuides"] {
  const result: AppSettings["prayerGuides"] = {};
  for (const [key, value] of Object.entries(guides)) {
    if (!/^[a-z0-9_]+$/.test(key) || key.length > 64) continue;
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    const record = value as Record<string, unknown>;
    const guide: AppSettings["prayerGuides"][string] = {};
    if (typeof record.caraSingkat === "string") guide.caraSingkat = record.caraSingkat.slice(0, 1600);
    if (typeof record.kenapaDikerjakan === "string") guide.kenapaDikerjakan = record.kenapaDikerjakan.slice(0, 1600);
    if (typeof record.catatan === "string") guide.catatan = record.catatan.slice(0, 1600);
    if (Object.keys(guide).length > 0) result[key] = guide;
  }
  return result;
}
