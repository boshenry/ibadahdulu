import dayjs from "dayjs";
import { net } from "electron";
import type { CityOption, PrayerSchedule, ProvinceOption } from "../../shared/types.js";

const BASE_URL = "https://equran.id/api/v2/shalat";
type UnknownRecord = Record<string, unknown>;

export class EquranService {
  async listProvinces(): Promise<ProvinceOption[]> {
    const json = await requestJson(`${BASE_URL}/provinsi`);
    const data = extractData(json);
    if (!Array.isArray(data)) throw new Error("Format daftar provinsi EQuran tidak dikenali.");
    return data.map((item) => {
      const name = String(item).trim();
      return { id: name, name };
    }).filter((item) => item.name.length > 0);
  }

  async listCities(province: ProvinceOption): Promise<CityOption[]> {
    const candidates = await this.tryPostCandidates(`${BASE_URL}/kabkota`, [
      { provinsi: province.name },
      { provinsi: province.id },
      { province: province.name },
      { nama_provinsi: province.name }
    ]);
    const list = firstArray(candidates);
    if (!list) throw new Error("Format daftar kabupaten/kota EQuran tidak dikenali.");
    return list.map((item) => normalizeCity(item, province)).filter((item): item is CityOption => item !== null);
  }

  async getDailySchedule(provinceName: string, cityName: string, date = dayjs().format("YYYY-MM-DD")): Promise<Omit<PrayerSchedule, "id" | "locationId" | "cityId" | "fetchedAt"> & { rawResponse: string }> {
    const parsedDate = dayjs(date, "YYYY-MM-DD");
    const candidates = await this.tryPostCandidates(`${BASE_URL}`, [
      { provinsi: provinceName, kabkota: cityName, tanggal: date },
      { provinsi: provinceName, kabkota: cityName, bulan: parsedDate.month() + 1, tahun: parsedDate.year() },
      { provinsi: provinceName, kabkota: cityName }
    ]);

    for (const candidate of candidates) {
      const schedule = normalizeSchedule(candidate, date);
      if (schedule) return { ...schedule, rawResponse: JSON.stringify(candidate) };
    }
    throw new Error("Format jadwal sholat EQuran tidak dikenali.");
  }

  private async tryPostCandidates(url: string, payloads: UnknownRecord[]): Promise<unknown[]> {
    const errors: string[] = [];
    const results: unknown[] = [];
    for (const payload of payloads) {
      try {
        const json = await requestJson(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        });
        results.push(json, extractData(json));
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error));
      }
    }
    if (results.length > 0) return results;
    throw new Error(toNetworkMessage(errors[0]));
  }
}

async function requestJson(url: string, init?: RequestInit): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await net.fetch(url, { ...init, signal: controller.signal });
    return readJson(response);
  } catch (primaryError) {
    try {
      const response = await fetch(url, { ...init, signal: controller.signal });
      return readJson(response);
    } catch (fallbackError) {
      throw new Error(toNetworkMessage(readError(primaryError) || readError(fallbackError)));
    }
  } finally {
    clearTimeout(timeout);
  }
}

function toNetworkMessage(detail?: string): string {
  const suffix = detail ? ` Detail teknis: ${detail}` : "";
  return `Tidak bisa menghubungi EQuran. Cek koneksi internet, DNS/proxy kantor, atau firewall Windows, lalu coba lagi.${suffix}`;
}

function readError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error ?? "");
}

async function readJson(response: Response): Promise<unknown> {
  if (!response.ok) throw new Error(`EQuran merespons HTTP ${response.status}.`);
  return response.json() as Promise<unknown>;
}

function extractData(value: unknown): unknown {
  if (isRecord(value) && "data" in value) return value.data;
  return value;
}

function firstArray(values: unknown[]): unknown[] | null {
  for (const value of values) {
    const data = extractData(value);
    if (Array.isArray(data)) return data;
    if (isRecord(data)) {
      for (const nested of Object.values(data)) {
        if (Array.isArray(nested)) return nested;
      }
    }
  }
  return null;
}

function normalizeCity(value: unknown, province: ProvinceOption): CityOption | null {
  if (typeof value === "string") {
    const name = value.trim();
    if (!name) return null;
    return { id: name, name, provinceId: province.id, provinceName: province.name };
  }
  if (!isRecord(value)) return null;
  const id = readFirstString(value, ["id", "kode", "kode_kota", "id_kota", "kabkota", "value"]);
  const name = readFirstString(value, ["nama", "name", "lokasi", "kabupaten", "kota", "label"]);
  if (!name) return null;
  return { id: id ?? name, name, provinceId: province.id, provinceName: province.name };
}

function normalizeSchedule(value: unknown, fallbackDate: string): Omit<PrayerSchedule, "id" | "locationId" | "cityId" | "fetchedAt"> | null {
  const data = extractData(value);
  const candidates: unknown[] = [data];
  if (isRecord(data)) {
    candidates.push(...Object.values(data));
    if (isRecord(data.jadwal)) candidates.push(data.jadwal);
    if (Array.isArray(data.jadwal)) {
      const selected = data.jadwal.find((item) => isRecord(item) && (item.tanggal_lengkap === fallbackDate || String(item.tanggal) === String(dayjs(fallbackDate).date())));
      if (selected) candidates.unshift(selected);
      candidates.push(...data.jadwal);
    }
  }

  for (const candidate of candidates) {
    if (!isRecord(candidate)) continue;
    const subuh = readFirstString(candidate, ["subuh", "fajr"]);
    const dzuhur = readFirstString(candidate, ["dzuhur", "zuhur", "dhuhr"]);
    const ashar = readFirstString(candidate, ["ashar", "asr"]);
    const maghrib = readFirstString(candidate, ["maghrib"]);
    const isya = readFirstString(candidate, ["isya", "isha"]);
    if (subuh && dzuhur && ashar && maghrib && isya) {
      return {
        scheduleDate: readFirstString(candidate, ["tanggal_lengkap", "date", "tanggal"]) ?? fallbackDate,
        subuh: cleanTime(subuh),
        dzuhur: cleanTime(dzuhur),
        ashar: cleanTime(ashar),
        maghrib: cleanTime(maghrib),
        isya: cleanTime(isya),
        source: "equran"
      };
    }
  }
  return null;
}

function readFirstString(record: UnknownRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return null;
}

function cleanTime(value: string): string {
  const match = value.match(/(\d{1,2})[:.](\d{2})/);
  if (!match) return value;
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
