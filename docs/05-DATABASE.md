# Database - Ibadah Dulu

## 1. Ringkasan

Ibadah Dulu menggunakan SQLite lokal. Database menyimpan pengaturan, lokasi, cache jadwal, alarm settings, alarm logs, dan Force Mode logs.

SQLite hanya boleh diakses dari Electron main process.

## 2. Prinsip Desain Database

- Local-first.
- Skema sederhana dan mudah dimigrasikan.
- Data jadwal terikat lokasi dan tanggal.
- Log tidak dikirim ke cloud.
- Simpan waktu dalam format stabil.
- Hindari menyimpan data pribadi yang tidak perlu.

## 3. Format Waktu

Rekomendasi:

- Tanggal lokal: `YYYY-MM-DD`
- Jam lokal: `HH:mm`
- Timestamp event: ISO string, misalnya `2026-07-02T04:32:00+07:00`

## 4. Tabel Minimal

Tabel wajib:

- `app_settings`
- `locations`
- `prayer_schedules`
- `alarm_settings`
- `alarm_logs`
- `force_mode_logs`

## 5. Schema Target

### 5.1 app_settings

Menyimpan pengaturan global aplikasi.

```sql
CREATE TABLE app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

Contoh key:

| Key | Value |
|---|---|
| `active_location_id` | ID lokasi aktif |
| `force_mode_enabled` | `true` atau `false` |
| `default_alarm_mode` | `normal`, `tegas`, atau `paksa` |
| `launch_on_startup` | `true` atau `false` |
| `minimize_to_tray` | `true` atau `false` |
| `rawatib_mode` | `10` atau `12` |

### 5.2 locations

Menyimpan lokasi dari EQuran dan pilihan user.

```sql
CREATE TABLE locations (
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
```

Nilai `source`:

- `manual`
- `geolocation_suggestion`

Index:

```sql
CREATE INDEX idx_locations_active ON locations (is_active);
CREATE INDEX idx_locations_city ON locations (city_id);
```

### 5.3 prayer_schedules

Menyimpan cache jadwal sholat.

```sql
CREATE TABLE prayer_schedules (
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
```

Unique constraint:

```sql
CREATE UNIQUE INDEX idx_prayer_schedules_location_date
ON prayer_schedules (location_id, schedule_date);
```

Index:

```sql
CREATE INDEX idx_prayer_schedules_date ON prayer_schedules (schedule_date);
CREATE INDEX idx_prayer_schedules_city_date ON prayer_schedules (city_id, schedule_date);
```

### 5.4 alarm_settings

Menyimpan pengaturan alarm per ibadah.

```sql
CREATE TABLE alarm_settings (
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
```

Nilai `category`:

- `wajib`
- `sunnah`

Nilai `alarm_mode`:

- `normal`
- `tegas`
- `paksa`

Nilai `audio_key`:

- `adzan-subuh`
- `adzan-umum`
- `adzan-umum`

Nilai `reminder_type`:

- `schedule_time`
- `fixed_time`
- `relative_before`
- `relative_after`

Contoh `prayer_key`:

| prayer_key | display_name | category |
|---|---|---|
| `subuh` | Subuh | wajib |
| `dzuhur` | Dzuhur | wajib |
| `ashar` | Ashar | wajib |
| `maghrib` | Maghrib | wajib |
| `isya` | Isya | wajib |
| `dhuha` | Dhuha | sunnah |
| `tahajud` | Tahajud | sunnah |
| `rawatib_qobliyah_subuh` | Qobliyah Subuh | sunnah |
| `rawatib_qobliyah_dzuhur` | Qobliyah Dzuhur | sunnah |
| `rawatib_badiyah_dzuhur` | Ba'diyah Dzuhur | sunnah |
| `rawatib_badiyah_maghrib` | Ba'diyah Maghrib | sunnah |
| `rawatib_badiyah_isya` | Ba'diyah Isya | sunnah |
| `hajat` | Hajat | sunnah |
| `taubat` | Taubat | sunnah |

Index:

```sql
CREATE INDEX idx_alarm_settings_enabled ON alarm_settings (enabled);
CREATE INDEX idx_alarm_settings_prayer_key ON alarm_settings (prayer_key);
```

### 5.5 alarm_logs

Menyimpan riwayat alarm.

```sql
CREATE TABLE alarm_logs (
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
```

Nilai `action`:

- `triggered`
- `start_prayer`
- `snooze`
- `stop`
- `missed`
- `quiet_completed`
- `emergency_exit`

Index:

```sql
CREATE INDEX idx_alarm_logs_scheduled_for ON alarm_logs (scheduled_for);
CREATE INDEX idx_alarm_logs_prayer_key ON alarm_logs (prayer_key);
```

### 5.6 force_mode_logs

Menyimpan event khusus Mode PAKSA.

```sql
CREATE TABLE force_mode_logs (
  id TEXT PRIMARY KEY,
  alarm_log_id TEXT,
  event_type TEXT NOT NULL,
  reason TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (alarm_log_id) REFERENCES alarm_logs(id)
);
```

Nilai `event_type`:

- `force_overlay_opened`
- `stop_blocked`
- `emergency_exit_requested`
- `emergency_exit_confirmed`
- `force_completed`

Index:

```sql
CREATE INDEX idx_force_mode_logs_created_at ON force_mode_logs (created_at);
```

## 6. Seed Data Alarm

Saat database pertama dibuat, aplikasi perlu membuat seed `alarm_settings`.

Sholat wajib:

| prayer_key | Rakaat | reminder_type | audio_key |
|---|---:|---|---|
| `subuh` | 2 | `schedule_time` | `adzan-subuh` |
| `dzuhur` | 4 | `schedule_time` | `adzan-umum` |
| `ashar` | 4 | `schedule_time` | `adzan-umum` |
| `maghrib` | 3 | `schedule_time` | `adzan-umum` |
| `isya` | 4 | `schedule_time` | `adzan-umum` |

Sunnah:

| prayer_key | Default rakaat | reminder_type | audio_key |
|---|---:|---|---|
| `dhuha` | 2 | `fixed_time` | `adzan-umum` |
| `tahajud` | 2 | `relative_before` | `adzan-umum` |
| `hajat` | 2 | `fixed_time` | `adzan-umum` |
| `taubat` | 2 | `fixed_time` | `adzan-umum` |

Rawatib dibuat sesuai mode default 12 rakaat. Setting rawatib dipakai sebagai toggle/konteks pada popup sholat fardhu terkait, bukan sebagai popup alarm terpisah.

## 7. Migration

Gunakan skema migrasi sederhana.

Tabel tambahan:

```sql
CREATE TABLE schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL
);
```

Aturan migrasi:

- Setiap perubahan schema harus punya version.
- Migration dijalankan dari main process saat app start.
- Migration harus idempotent jika memungkinkan.
- Backup manual bisa dipertimbangkan sebelum migration besar.

## 8. Data Retention

Rekomendasi awal:

- Jadwal sholat cache disimpan minimal 30 hari.
- Alarm logs disimpan minimal 90 hari.
- Force mode logs disimpan minimal 180 hari.
- Jangan auto-delete pada versi awal kecuali ada setting jelas.

## 9. Validasi Data

Validasi wajib sebelum tulis database:

- `prayer_key` harus enum yang dikenal.
- `alarm_mode` harus `normal`, `tegas`, atau `paksa`.
- `audio_key` harus `adzan-subuh`, `adzan-umum`, atau `adzan-umum`.
- Waktu harus format `HH:mm`.
- Tanggal harus format `YYYY-MM-DD`.
- Alasan emergency exit tidak boleh kosong dan dibatasi panjangnya.

