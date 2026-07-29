import { BrowserWindow, app, ipcMain, screen } from "electron";
import type { AlarmScheduler } from "../scheduler/alarmScheduler.js";
import type { AlarmService } from "../services/alarmService.js";
import type { AppSettingsService } from "../services/appSettingsService.js";
import type { AudioService } from "../services/audioService.js";
import type { LocationService } from "../services/locationService.js";
import type { ScheduleService } from "../services/scheduleService.js";
import { parseAlarmAcknowledgement, parsePrayerKey, parseProvince, parseRawatibMode, parseSaveLocationInput, parseUpdateAlarmSettingInput, parseUpdateAppSettingsInput } from "../validation.js";

interface Services {
  locations: LocationService;
  schedules: ScheduleService;
  alarms: AlarmService;
  audio: AudioService;
  scheduler: AlarmScheduler;
  settings: AppSettingsService;
  onSettingsUpdated(settings: ReturnType<AppSettingsService["getSettings"]>): void;
}

export function registerIpcHandlers(services: Services): void {
  ipcMain.handle("app:relaunch", async () => {
    app.relaunch();
    app.exit(0);
  });

  ipcMain.handle("app:bootstrap", async () => {
    const today = await services.schedules.refreshToday();
    services.scheduler.reschedule();
    return {
      today,
      settings: services.settings.getSettings()
    };
  });

  ipcMain.handle("app:fit-current-window", async (event, payload: unknown) => {
    if (!isFitWindowInput(payload)) throw new Error("Ukuran window tidak valid.");
    const window = BrowserWindow.fromWebContents(event.sender);
    if (!window || window.isDestroyed() || window.isFullScreen()) return;
    const display = screen.getDisplayMatching(window.getBounds());
    const maxWidth = Math.max(560, display.workArea.width - 80);
    const maxHeight = Math.max(520, display.workArea.height - 80);
    const width = clamp(Math.ceil(payload.width), 560, Math.min(760, maxWidth));
    const height = clamp(Math.ceil(payload.height), 520, maxHeight);
    window.setContentSize(width, height);
    window.center();
  });

  ipcMain.handle("settings:get", async () => services.settings.getSettings());
  ipcMain.handle("settings:update", async (_event, payload: unknown) => {
    const input = parseUpdateAppSettingsInput(payload);
    const settings = services.settings.updateSettings(input);
    services.onSettingsUpdated(settings);
    return settings;
  });

  ipcMain.handle("location:list-provinces", async () => services.locations.listProvinces());
  ipcMain.handle("location:list-cities", async (_event, payload: unknown) => {
    const province = parseProvince(payload);
    return services.locations.listCities(province);
  });
  ipcMain.handle("location:save-active", async (_event, payload: unknown) => {
    const input = parseSaveLocationInput(payload);
    const location = services.locations.saveActiveLocation(input);
    services.scheduler.reschedule();
    return location;
  });

  ipcMain.handle("schedule:get-today", async () => services.schedules.getToday());
  ipcMain.handle("schedule:refresh-today", async () => {
    const result = await services.schedules.refreshToday();
    services.scheduler.reschedule();
    return result;
  });

  ipcMain.handle("alarm:list-settings", async () => services.alarms.listSettings());
  ipcMain.handle("alarm:update-setting", async (_event, payload: unknown) => {
    const input = parseUpdateAlarmSettingInput(payload);
    const setting = services.alarms.updateSetting(input);
    services.scheduler.reschedule();
    return setting;
  });
  ipcMain.handle("alarm:list-logs", async () => services.alarms.listLogs());
  ipcMain.handle("alarm:clear-logs", async () => services.alarms.clearLogs());
  ipcMain.handle("alarm:trigger-test", async (_event, payload: unknown) => services.alarms.triggerTest(parsePrayerKey(payload)));
  ipcMain.handle("alarm:get-rawatib-mode", async () => services.alarms.getRawatibMode());
  ipcMain.handle("alarm:update-rawatib-mode", async (_event, payload: unknown) => {
    const mode = services.alarms.updateRawatibMode(parseRawatibMode(payload));
    services.scheduler.reschedule();
    return mode;
  });
  ipcMain.handle("alarm:get-active-event", async (_event, payload: unknown) => {
    if (typeof payload !== "string" || payload.trim().length === 0) throw new Error("ID alarm tidak valid.");
    return services.alarms.getActiveEvent(payload.trim());
  });
  ipcMain.handle("alarm:acknowledge", async (event, payload: unknown) => {
    const input = parseAlarmAcknowledgement(payload);
    services.alarms.acknowledge(input.alarmLogId, input.action, event.sender, input.reason);
  });

  ipcMain.handle("audio:get-statuses", async () => services.audio.getStatuses());
  ipcMain.handle("alarm:scheduler-debug", async () => services.scheduler.getDebugState());
}

function isFitWindowInput(value: unknown): value is { width: number; height: number } {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return Number.isFinite(record.width) && Number.isFinite(record.height);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

