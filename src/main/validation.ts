import type { AlarmAction, AppSettings, ProvinceOption, SaveLocationInput, UpdateAlarmSettingInput, UpdateAppSettingsInput } from "../shared/types.js";

type UnknownRecord = Record<string, unknown>;

export function parseProvince(value: unknown): ProvinceOption {
  const record = parseRecord(value, "Provinsi tidak valid.");
  return {
    id: parseNonEmptyString(record.id, "ID provinsi wajib diisi."),
    name: parseNonEmptyString(record.name, "Nama provinsi wajib diisi.")
  };
}

export function parseSaveLocationInput(value: unknown): SaveLocationInput {
  const record = parseRecord(value, "Lokasi tidak valid.");
  const source = parseNonEmptyString(record.source, "Sumber lokasi wajib diisi.");
  if (source !== "manual" && source !== "geolocation_suggestion") {
    throw new Error("Sumber lokasi tidak valid.");
  }
  return {
    provinceId: parseNonEmptyString(record.provinceId, "ID provinsi wajib diisi."),
    provinceName: parseNonEmptyString(record.provinceName, "Nama provinsi wajib diisi."),
    cityId: parseNonEmptyString(record.cityId, "ID kabupaten/kota wajib diisi."),
    cityName: parseNonEmptyString(record.cityName, "Nama kabupaten/kota wajib diisi."),
    source
  };
}

export function parsePrayerKey(value: unknown): string {
  const prayerKey = parseNonEmptyString(value, "Ibadah tidak valid.");
  if (!/^[a-z0-9_]+$/.test(prayerKey) || prayerKey.length > 64) {
    throw new Error("Ibadah tidak valid.");
  }
  return prayerKey;
}

export function parseUpdateAlarmSettingInput(value: unknown): UpdateAlarmSettingInput {
  const record = parseRecord(value, "Pengaturan alarm tidak valid.");
  const id = parseNonEmptyString(record.id, "ID alarm wajib diisi.");
  if (typeof record.enabled !== "boolean") throw new Error("Status alarm tidak valid.");
  const alarmMode = parseNonEmptyString(record.alarmMode, "Mode alarm wajib diisi.");
  if (!["normal", "tegas", "paksa"].includes(alarmMode)) throw new Error("Mode alarm tidak valid.");
  const result: UpdateAlarmSettingInput = { id, enabled: record.enabled, alarmMode: alarmMode as UpdateAlarmSettingInput["alarmMode"] };
  if (record.rakaat !== undefined) {
    if (typeof record.rakaat !== "number" || !Number.isInteger(record.rakaat) || record.rakaat < 1 || record.rakaat > 12) {
      throw new Error("Jumlah rakaat tidak valid.");
    }
    result.rakaat = record.rakaat;
  }
  if (record.fixedTime !== undefined) {
    if (record.fixedTime !== null && (typeof record.fixedTime !== "string" || !/^\d{2}:\d{2}$/.test(record.fixedTime))) {
      throw new Error("Format waktu harus HH:mm.");
    }
    result.fixedTime = record.fixedTime;
  }
  if (record.offsetMinutes !== undefined) {
    if (record.offsetMinutes !== null && (typeof record.offsetMinutes !== "number" || !Number.isInteger(record.offsetMinutes) || record.offsetMinutes < -180 || record.offsetMinutes > 180)) {
      throw new Error("Offset reminder tidak valid.");
    }
    result.offsetMinutes = record.offsetMinutes;
  }
  if (record.showOnDashboard !== undefined) {
    if (typeof record.showOnDashboard !== "boolean") throw new Error("Pengaturan dashboard tidak valid.");
    result.showOnDashboard = record.showOnDashboard;
  }
  return result;
}

export function parseUpdateAppSettingsInput(value: unknown): UpdateAppSettingsInput {
  const record = parseRecord(value, 'Pengaturan aplikasi tidak valid.');
  if (typeof record.minimizeToTray !== 'boolean') throw new Error('Pengaturan tray tidak valid.');
  if (typeof record.launchOnStartup !== 'boolean') throw new Error('Pengaturan startup tidak valid.');
  const notesRecord = parseRecord(record.prayerNotes, 'Catatan ibadah tidak valid.');
  const prayerNotes: AppSettings['prayerNotes'] = {};
  for (const [key, note] of Object.entries(notesRecord)) {
    if (!/^[a-z0-9_]+$/.test(key) || key.length > 64) continue;
    if (typeof note !== 'string') continue;
    prayerNotes[key] = note.slice(0, 1200);
  }

  const prayerGuides: AppSettings['prayerGuides'] = {};
  if (record.prayerGuides !== undefined) {
    const guidesRecord = parseRecord(record.prayerGuides, 'Panduan ibadah tidak valid.');
    for (const [key, guideValue] of Object.entries(guidesRecord)) {
      if (!/^[a-z0-9_]+$/.test(key) || key.length > 64) continue;
      if (!guideValue || typeof guideValue !== 'object' || Array.isArray(guideValue)) continue;
      const guideRecord = guideValue as Record<string, unknown>;
      const guide: AppSettings['prayerGuides'][string] = {};
      if (typeof guideRecord.caraSingkat === 'string') guide.caraSingkat = guideRecord.caraSingkat.slice(0, 1600);
      if (typeof guideRecord.kenapaDikerjakan === 'string') guide.kenapaDikerjakan = guideRecord.kenapaDikerjakan.slice(0, 1600);
      if (typeof guideRecord.catatan === 'string') guide.catatan = guideRecord.catatan.slice(0, 1600);
      if (Object.keys(guide).length > 0) prayerGuides[key] = guide;
    }
  }

  return { minimizeToTray: record.minimizeToTray, launchOnStartup: record.launchOnStartup, prayerNotes, prayerGuides };
}

export function parseAlarmAcknowledgement(value: unknown): { alarmLogId: string; action: AlarmAction; reason: string | null } {
  const record = parseRecord(value, "Aksi alarm tidak valid.");
  const alarmLogId = parseNonEmptyString(record.alarmLogId, "ID log alarm wajib diisi.");
  const action = parseNonEmptyString(record.action, "Aksi alarm wajib diisi.");
  if (!["start_prayer", "snooze", "stop", "emergency_exit"].includes(action)) throw new Error("Aksi alarm tidak dikenal.");

  let reason: string | null = null;
  if (action === "emergency_exit") {
    reason = parseNonEmptyString(record.reason, "Alasan darurat wajib diisi.");
    if (reason.length < 10) throw new Error("Alasan darurat minimal 10 karakter.");
    if (reason.length > 300) throw new Error("Alasan darurat maksimal 300 karakter.");
  }

  return { alarmLogId, action: action as AlarmAction, reason };
}

export function parseRawatibMode(value: unknown): "10" | "12" {
  const mode = parseNonEmptyString(value, "Mode rawatib wajib diisi.");
  if (mode !== "10" && mode !== "12") throw new Error("Mode rawatib tidak valid.");
  return mode;
}

function parseRecord(value: unknown, message: string): UnknownRecord {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(message);
  return value as UnknownRecord;
}

function parseNonEmptyString(value: unknown, message: string): string {
  if (typeof value !== "string" || value.trim().length === 0) throw new Error(message);
  return value.trim();
}
