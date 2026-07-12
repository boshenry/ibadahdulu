import Database from "better-sqlite3";
import { app } from "electron";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { runMigrations } from "./migrations.js";

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (db) return db;

  const dataDir = process.env.IBADAH_DULU_DATA_DIR ?? app.getPath("userData");
  mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, "ibadah-dulu.db");
  db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  runMigrations(db);
  seedDefaults(db);
  return db;
}

function seedDefaults(database: Database.Database): void {
  const now = new Date().toISOString();
  const insertSetting = database.prepare(`
INSERT OR IGNORE INTO app_settings (key, value, updated_at)
VALUES (?, ?, ?)
`);
  insertSetting.run("force_mode_enabled", "false", now);
  insertSetting.run("default_alarm_mode", "normal", now);
  insertSetting.run("launch_on_startup", "false", now);
  insertSetting.run("minimize_to_tray", "true", now);
  insertSetting.run("rawatib_mode", "12", now);

  const insertAlarm = database.prepare(`
INSERT OR IGNORE INTO alarm_settings (
  id, prayer_key, display_name, category, enabled, rakaat, alarm_mode, audio_key,
  reminder_type, fixed_time, relative_to, offset_minutes, snooze_limit,
  quiet_duration_minutes, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

  const alarms = [
    ["alarm-subuh", "subuh", "Subuh", "wajib", 1, 2, "normal", "adzan-subuh", "schedule_time", null, null, null, 3, 10],
    ["alarm-dzuhur", "dzuhur", "Dzuhur", "wajib", 1, 4, "normal", "adzan-umum", "schedule_time", null, null, null, 3, 10],
    ["alarm-ashar", "ashar", "Ashar", "wajib", 1, 4, "normal", "adzan-umum", "schedule_time", null, null, null, 3, 10],
    ["alarm-maghrib", "maghrib", "Maghrib", "wajib", 1, 3, "normal", "adzan-umum", "schedule_time", null, null, null, 3, 10],
    ["alarm-isya", "isya", "Isya", "wajib", 1, 4, "normal", "adzan-umum", "schedule_time", null, null, null, 3, 10],
    ["alarm-dhuha", "dhuha", "Dhuha", "sunnah", 1, 2, "normal", "adzan-umum", "fixed_time", "08:00", null, null, 3, 10],
    ["alarm-tahajud", "tahajud", "Tahajud", "sunnah", 1, 2, "normal", "adzan-umum", "relative_before", null, "subuh", -60, 3, 15],
    ["alarm-rawatib-qobliyah-subuh", "rawatib_qobliyah_subuh", "Qobliyah Subuh", "sunnah", 1, 2, "normal", "adzan-umum", "relative_after", null, "subuh", 0, 3, 6],
    ["alarm-rawatib-qobliyah-dzuhur", "rawatib_qobliyah_dzuhur", "Qobliyah Dzuhur", "sunnah", 1, 4, "normal", "adzan-umum", "relative_after", null, "dzuhur", 0, 3, 10],
    ["alarm-rawatib-badiyah-dzuhur", "rawatib_badiyah_dzuhur", "Ba'diyah Dzuhur", "sunnah", 1, 2, "normal", "adzan-umum", "relative_after", null, "dzuhur", 10, 3, 6],
    ["alarm-rawatib-badiyah-maghrib", "rawatib_badiyah_maghrib", "Ba'diyah Maghrib", "sunnah", 1, 2, "normal", "adzan-umum", "relative_after", null, "maghrib", 10, 3, 6],
    ["alarm-rawatib-badiyah-isya", "rawatib_badiyah_isya", "Ba'diyah Isya", "sunnah", 1, 2, "normal", "adzan-umum", "relative_after", null, "isya", 10, 3, 6],
    ["alarm-hajat", "hajat", "Hajat", "sunnah", 0, 2, "normal", "adzan-umum", "fixed_time", "20:30", null, null, 3, 10],
    ["alarm-taubat", "taubat", "Taubat", "sunnah", 0, 2, "normal", "adzan-umum", "fixed_time", "21:00", null, null, 3, 10]
  ];

  for (const alarm of alarms) {
    insertAlarm.run(...alarm, now, now);
  }

  normalizeRawatibQobliyahTiming(database, now);
}

function normalizeRawatibQobliyahTiming(database: Database.Database, now: string): void {
  database.prepare(`
UPDATE alarm_settings
SET reminder_type = 'relative_after',
    offset_minutes = CASE WHEN offset_minutes IS NULL OR offset_minutes < 0 THEN 0 ELSE offset_minutes END,
    updated_at = ?
WHERE prayer_key IN ('rawatib_qobliyah_subuh', 'rawatib_qobliyah_dzuhur')
  AND (reminder_type = 'relative_before' OR offset_minutes IS NULL OR offset_minutes < 0)
`).run(now);
}
