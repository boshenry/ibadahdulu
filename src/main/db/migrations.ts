import type Database from "better-sqlite3";

interface Migration {
  version: number;
  name: string;
  up: string;
}

const migrations: Migration[] = [
  {
    version: 1,
    name: "initial_schema",
    up: `
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS locations (
  id TEXT PRIMARY KEY,
  province_id TEXT NOT NULL,
  province_name TEXT NOT NULL,
  city_id TEXT NOT NULL,
  city_name TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'manual',
  is_active INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_locations_active ON locations (is_active);
CREATE INDEX IF NOT EXISTS idx_locations_city ON locations (city_id);

CREATE TABLE IF NOT EXISTS prayer_schedules (
  id TEXT PRIMARY KEY,
  location_id TEXT NOT NULL,
  city_id TEXT NOT NULL,
  schedule_date TEXT NOT NULL,
  subuh TEXT NOT NULL,
  dzuhur TEXT NOT NULL,
  ashar TEXT NOT NULL,
  maghrib TEXT NOT NULL,
  isya TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'equran',
  fetched_at TEXT NOT NULL,
  raw_response TEXT,
  FOREIGN KEY (location_id) REFERENCES locations(id)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_prayer_schedules_location_date ON prayer_schedules (location_id, schedule_date);
CREATE INDEX IF NOT EXISTS idx_prayer_schedules_date ON prayer_schedules (schedule_date);
CREATE INDEX IF NOT EXISTS idx_prayer_schedules_city_date ON prayer_schedules (city_id, schedule_date);

CREATE TABLE IF NOT EXISTS alarm_settings (
  id TEXT PRIMARY KEY,
  prayer_key TEXT NOT NULL,
  display_name TEXT NOT NULL,
  category TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  rakaat INTEGER NOT NULL,
  alarm_mode TEXT NOT NULL DEFAULT 'normal',
  audio_key TEXT NOT NULL DEFAULT 'adzan-umum',
  reminder_type TEXT NOT NULL,
  fixed_time TEXT,
  relative_to TEXT,
  offset_minutes INTEGER,
  snooze_limit INTEGER NOT NULL DEFAULT 3,
  quiet_duration_minutes INTEGER NOT NULL DEFAULT 10,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_alarm_settings_enabled ON alarm_settings (enabled);
CREATE INDEX IF NOT EXISTS idx_alarm_settings_prayer_key ON alarm_settings (prayer_key);

CREATE TABLE IF NOT EXISTS alarm_logs (
  id TEXT PRIMARY KEY,
  alarm_setting_id TEXT,
  prayer_key TEXT NOT NULL,
  display_name TEXT NOT NULL,
  scheduled_for TEXT NOT NULL,
  triggered_at TEXT NOT NULL,
  alarm_mode TEXT NOT NULL,
  action TEXT NOT NULL,
  snooze_count INTEGER NOT NULL DEFAULT 0,
  note TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (alarm_setting_id) REFERENCES alarm_settings(id)
);
CREATE INDEX IF NOT EXISTS idx_alarm_logs_scheduled_for ON alarm_logs (scheduled_for);
CREATE INDEX IF NOT EXISTS idx_alarm_logs_prayer_key ON alarm_logs (prayer_key);

CREATE TABLE IF NOT EXISTS force_mode_logs (
  id TEXT PRIMARY KEY,
  alarm_log_id TEXT,
  event_type TEXT NOT NULL,
  reason TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (alarm_log_id) REFERENCES alarm_logs(id)
);
CREATE INDEX IF NOT EXISTS idx_force_mode_logs_created_at ON force_mode_logs (created_at);
`
  },
  {
    version: 2,
    name: "alarm_dashboard_visibility",
    up: `
ALTER TABLE alarm_settings ADD COLUMN show_on_dashboard INTEGER NOT NULL DEFAULT 0;
`
  },
  {
    version: 3,
    name: "simplify_alarm_audio",
    up: `
UPDATE alarm_settings
SET audio_key = 'adzan-umum'
WHERE audio_key = 'reminder-soft';
`
  }
];

export function runMigrations(db: Database.Database): void {
  db.exec(`
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL
);
`);

  const applied = new Set(
    db.prepare("SELECT version FROM schema_migrations").all().map((row) => Number((row as { version: number }).version))
  );

  const insert = db.prepare("INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)");
  for (const migration of migrations) {
    if (applied.has(migration.version)) continue;
    const apply = db.transaction(() => {
      db.exec(migration.up);
      insert.run(migration.version, migration.name, new Date().toISOString());
    });
    apply();
  }
}
