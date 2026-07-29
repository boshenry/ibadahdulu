import type { IbadahContent } from "./ibadahContent.js";

export type PrayerKey = "subuh" | "dzuhur" | "ashar" | "maghrib" | "isya";

export interface ProvinceOption {
  id: string;
  name: string;
}

export interface CityOption {
  id: string;
  name: string;
  provinceId: string;
  provinceName: string;
}

export interface LocationRecord {
  id: string;
  provinceId: string;
  provinceName: string;
  cityId: string;
  cityName: string;
  source: "manual" | "geolocation_suggestion";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PrayerSchedule {
  id: string;
  locationId: string;
  cityId: string;
  scheduleDate: string;
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
  source: "equran";
  fetchedAt: string;
}

export interface TodayScheduleResult {
  location: LocationRecord | null;
  schedule: PrayerSchedule | null;
  status: "ready" | "missing-location" | "missing-schedule" | "offline-cache";
  message: string | null;
}

export interface SaveLocationInput {
  provinceId: string;
  provinceName: string;
  cityId: string;
  cityName: string;
  source: "manual" | "geolocation_suggestion";
}

export interface AppSettings {
  minimizeToTray: boolean;
  launchOnStartup: boolean;
  prayerNotes: Record<string, string>;
  prayerGuides: Record<string, Partial<IbadahContent>>;
}

export interface UpdateAppSettingsInput {
  minimizeToTray: boolean;
  launchOnStartup: boolean;
  prayerNotes: Record<string, string>;
  prayerGuides: Record<string, Partial<IbadahContent>>;
}

export interface AppBootstrap {
  today: TodayScheduleResult;
  settings: AppSettings;
}

export interface FitCurrentWindowInput {
  width: number;
  height: number;
}

export type AlarmMode = "normal" | "tegas" | "paksa";
export type AlarmAction = "start_prayer" | "snooze" | "stop" | "emergency_exit";
export type AudioKey = "adzan-subuh" | "adzan-umum";

export type RawatibTiming = "before" | "after";

export interface RawatibReminder {
  prayerKey: string;
  displayName: string;
  timing: RawatibTiming;
  rakaat: number;
  caraSingkat: string;
  kenapaDikerjakan: string;
  catatan?: string;
}

export interface AlarmSetting {
  id: string;
  prayerKey: string;
  displayName: string;
  category: "wajib" | "sunnah";
  enabled: boolean;
  rakaat: number;
  alarmMode: AlarmMode;
  audioKey: AudioKey;
  reminderType: string;
  fixedTime: string | null;
  relativeTo: string | null;
  offsetMinutes: number | null;
  snoozeLimit: number;
  quietDurationMinutes: number;
  showOnDashboard: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateAlarmSettingInput {
  id: string;
  enabled: boolean;
  alarmMode: AlarmMode;
  rakaat?: number;
  fixedTime?: string | null;
  offsetMinutes?: number | null;
  showOnDashboard?: boolean;
}

export interface AlarmAcknowledgementInput {
  alarmLogId: string;
  action: AlarmAction;
  reason?: string | null;
}

export interface AlarmLog {
  id: string;
  alarmSettingId: string | null;
  prayerKey: string;
  displayName: string;
  scheduledFor: string;
  triggeredAt: string;
  alarmMode: AlarmMode;
  action: string;
  snoozeCount: number;
  note: string | null;
  createdAt: string;
}

export interface AudioStatus {
  key: AudioKey;
  fileName: string;
  exists: boolean;
}

export interface ActiveAlarmEvent {
  alarmLogId: string;
  setting: AlarmSetting;
  scheduledFor: string;
  snoozeCount: number;
  audio: AudioStatus & { url: string | null };
  content: IbadahContent;
  rawatibReminders: RawatibReminder[];
}

export interface IbadahDuluApi {
  app: {
    bootstrap(): Promise<AppBootstrap>;
    fitCurrentWindow(input: FitCurrentWindowInput): Promise<void>;
    relaunch(): Promise<void>;
  };
  settings: {
    get(): Promise<AppSettings>;
    update(input: UpdateAppSettingsInput): Promise<AppSettings>;
  };
  location: {
    listProvinces(): Promise<ProvinceOption[]>;
    listCities(province: ProvinceOption): Promise<CityOption[]>;
    saveActiveLocation(input: SaveLocationInput): Promise<LocationRecord>;
  };
  schedule: {
    getToday(): Promise<TodayScheduleResult>;
    refreshToday(): Promise<TodayScheduleResult>;
  };
  alarm: {
    listSettings(): Promise<AlarmSetting[]>;
    updateSetting(input: UpdateAlarmSettingInput): Promise<AlarmSetting>;
    listLogs(): Promise<AlarmLog[]>;
    clearLogs(): Promise<void>;
    triggerTest(prayerKey: string): Promise<ActiveAlarmEvent>;
    getRawatibMode(): Promise<"10" | "12">;
    updateRawatibMode(mode: "10" | "12"): Promise<"10" | "12">;
    getActiveEvent(alarmLogId: string): Promise<ActiveAlarmEvent | null>;
    acknowledge(alarmLogId: string, action: AlarmAction, reason?: string | null): Promise<void>;
  };
  audio: {
    getStatuses(): Promise<AudioStatus[]>;
  };
}
