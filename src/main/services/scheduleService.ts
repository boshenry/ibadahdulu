import dayjs from "dayjs";
import type Database from "better-sqlite3";
import type { LocationRecord, PrayerSchedule, TodayScheduleResult } from "../../shared/types.js";
import { EquranService } from "./equranService.js";
import { LocationService } from "./locationService.js";

interface ScheduleRow {
  id: string;
  location_id: string;
  city_id: string;
  schedule_date: string;
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
  source: "equran";
  fetched_at: string;
}

export class ScheduleService {
  constructor(
    private readonly db: Database.Database,
    private readonly equran: EquranService,
    private readonly locations: LocationService
  ) {}

  getToday(): TodayScheduleResult {
    const location = this.locations.getActiveLocation();
    if (!location) {
      return { location: null, schedule: null, status: "missing-location", message: "Lokasi belum dipilih." };
    }

    const schedule = this.getScheduleForDate(location, dayjs().format("YYYY-MM-DD"));
    if (!schedule) {
      return { location, schedule: null, status: "missing-schedule", message: "Jadwal hari ini belum tersimpan. Sambungkan internet lalu refresh jadwal." };
    }

    return { location, schedule, status: "ready", message: null };
  }

  async refreshToday(): Promise<TodayScheduleResult> {
    const location = this.locations.getActiveLocation();
    if (!location) {
      return { location: null, schedule: null, status: "missing-location", message: "Pilih provinsi dan kabupaten/kota dulu." };
    }

    const today = dayjs().format("YYYY-MM-DD");
    try {
      const remote = await this.equran.getDailySchedule(location.provinceName, location.cityName, today);
      const fetchedAt = new Date().toISOString();
      const id = `${location.id}:${today}`;
      this.db.prepare(`
INSERT INTO prayer_schedules (
  id, location_id, city_id, schedule_date, subuh, dzuhur, ashar, maghrib, isya, source, fetched_at, raw_response
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'equran', ?, ?)
ON CONFLICT(location_id, schedule_date) DO UPDATE SET
  subuh = excluded.subuh,
  dzuhur = excluded.dzuhur,
  ashar = excluded.ashar,
  maghrib = excluded.maghrib,
  isya = excluded.isya,
  fetched_at = excluded.fetched_at,
  raw_response = excluded.raw_response
`).run(id, location.id, location.cityId, today, remote.subuh, remote.dzuhur, remote.ashar, remote.maghrib, remote.isya, fetchedAt, remote.rawResponse);

      return { location, schedule: this.getScheduleForDate(location, today), status: "ready", message: null };
    } catch (error) {
      const cached = this.getScheduleForDate(location, today);
      const message = error instanceof Error ? error.message : "Refresh jadwal gagal.";
      if (cached) {
        return { location, schedule: cached, status: "offline-cache", message: `Gagal refresh jadwal. Menampilkan cache lokal. Detail: ${message}` };
      }
      return { location, schedule: null, status: "missing-schedule", message };
    }
  }

  private getScheduleForDate(location: LocationRecord, date: string): PrayerSchedule | null {
    const row = this.db.prepare("SELECT * FROM prayer_schedules WHERE location_id = ? AND schedule_date = ? LIMIT 1").get(location.id, date) as ScheduleRow | undefined;
    return row ? mapSchedule(row) : null;
  }
}

function mapSchedule(row: ScheduleRow): PrayerSchedule {
  return {
    id: row.id,
    locationId: row.location_id,
    cityId: row.city_id,
    scheduleDate: row.schedule_date,
    subuh: row.subuh,
    dzuhur: row.dzuhur,
    ashar: row.ashar,
    maghrib: row.maghrib,
    isya: row.isya,
    source: row.source,
    fetchedAt: row.fetched_at
  };
}
