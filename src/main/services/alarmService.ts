import type Database from "better-sqlite3";
import { BrowserWindow, type WebContents } from "electron";
import dayjs from "dayjs";
import type { ActiveAlarmEvent, AlarmAction, AlarmLog, AlarmSetting, UpdateAlarmSettingInput } from "../../shared/types.js";
import { applyPrayerGuide, ibadahContent, type IbadahContentKey } from "../../shared/ibadahContent.js";
import { getRawatibRemindersForFardhu } from "../../shared/rawatibReminder.js";
import { AudioService } from "./audioService.js";
import { AppSettingsService } from "./appSettingsService.js";

interface AlarmSettingRow {
  id: string;
  prayer_key: string;
  display_name: string;
  category: "wajib" | "sunnah";
  enabled: number;
  rakaat: number;
  alarm_mode: "normal" | "tegas" | "paksa";
  audio_key: "adzan-subuh" | "adzan-umum";
  reminder_type: string;
  fixed_time: string | null;
  relative_to: string | null;
  offset_minutes: number | null;
  snooze_limit: number;
  quiet_duration_minutes: number;
  show_on_dashboard: number;
  created_at: string;
  updated_at: string;
}

interface AlarmLogRow {
  id: string;
  alarm_setting_id: string | null;
  prayer_key: string;
  display_name: string;
  scheduled_for: string;
  triggered_at: string;
  alarm_mode: "normal" | "tegas" | "paksa";
  action: string;
  snooze_count: number;
  note: string | null;
  created_at: string;
}

export class AlarmService {
  private readonly activeEvents = new Map<string, ActiveAlarmEvent>();
  private readonly snoozeTimers = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly db: Database.Database,
    private readonly audio: AudioService,
    private readonly settings: AppSettingsService,
    private readonly rendererPath: string,
    private readonly preloadPath: string
  ) {}

  listSettings(): AlarmSetting[] {
    const rows = this.db.prepare("SELECT * FROM alarm_settings ORDER BY category ASC, rowid ASC").all() as AlarmSettingRow[];
    return rows.map(mapSetting);
  }

  updateSetting(input: UpdateAlarmSettingInput): AlarmSetting {
    const now = new Date().toISOString();
    this.db.prepare(`
UPDATE alarm_settings
SET enabled = ?,
    alarm_mode = ?,
    rakaat = COALESCE(?, rakaat),
    fixed_time = CASE WHEN reminder_type = 'fixed_time' THEN COALESCE(?, fixed_time) ELSE fixed_time END,
    offset_minutes = COALESCE(?, offset_minutes),
    show_on_dashboard = COALESCE(?, show_on_dashboard),
    updated_at = ?
WHERE id = ?
`).run(input.enabled ? 1 : 0, input.alarmMode, input.rakaat ?? null, input.fixedTime ?? null, input.offsetMinutes ?? null, input.showOnDashboard === undefined ? null : (input.showOnDashboard ? 1 : 0), now, input.id);
    const row = this.db.prepare("SELECT * FROM alarm_settings WHERE id = ? LIMIT 1").get(input.id) as AlarmSettingRow | undefined;
    if (!row) throw new Error("Pengaturan alarm tidak ditemukan.");
    return mapSetting(row);
  }

  getEnabledSettings(): AlarmSetting[] {
    const rows = this.db.prepare("SELECT * FROM alarm_settings WHERE enabled = 1 ORDER BY rowid ASC").all() as AlarmSettingRow[];
    return rows.map(mapSetting);
  }

  getRawatibMode(): "10" | "12" {
    const row = this.db.prepare("SELECT value FROM app_settings WHERE key = 'rawatib_mode' LIMIT 1").get() as { value: string } | undefined;
    return row?.value === "10" ? "10" : "12";
  }

  updateRawatibMode(mode: "10" | "12"): "10" | "12" {
    const now = new Date().toISOString();
    this.db.prepare(`
INSERT INTO app_settings (key, value, updated_at) VALUES ('rawatib_mode', ?, ?)
ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
`).run(mode, now);
    this.db.prepare("UPDATE alarm_settings SET rakaat = ?, updated_at = ? WHERE prayer_key = 'rawatib_qobliyah_dzuhur'")
      .run(mode === "10" ? 2 : 4, now);
    return mode;
  }

  listLogs(): AlarmLog[] {
    const rows = this.db.prepare("SELECT * FROM alarm_logs ORDER BY created_at DESC LIMIT 50").all() as AlarmLogRow[];
    return rows.map(mapLog);
  }

  clearLogs(): void {
    const clearAllLogs = this.db.transaction(() => {
      this.db.prepare("DELETE FROM force_mode_logs").run();
      this.db.prepare("DELETE FROM alarm_logs").run();
    });
    clearAllLogs();
  }

  getSettingByPrayerKey(prayerKey: string): AlarmSetting | null {
    const row = this.db.prepare("SELECT * FROM alarm_settings WHERE prayer_key = ? LIMIT 1").get(prayerKey) as AlarmSettingRow | undefined;
    return row ? mapSetting(row) : null;
  }

  logMissed(setting: AlarmSetting, scheduledFor: string): void {
    const now = new Date().toISOString();
    const logId = `alarm-log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    this.db.prepare(`
INSERT INTO alarm_logs (id, alarm_setting_id, prayer_key, display_name, scheduled_for, triggered_at, alarm_mode, action, snooze_count, note, created_at)
VALUES (?, ?, ?, ?, ?, ?, ?, 'missed', 0, ?, ?)
`).run(logId, setting.id, setting.prayerKey, setting.displayName, scheduledFor, now, setting.alarmMode, "Aplikasi dibuka setelah waktu alarm lewat.", now);
  }

  async openAlarm(setting: AlarmSetting, scheduledFor: string, snoozeCount = 0): Promise<ActiveAlarmEvent> {
    const triggeredAt = new Date().toISOString();
    const logId = "alarm-log-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    this.db.prepare([
      "INSERT INTO alarm_logs (id, alarm_setting_id, prayer_key, display_name, scheduled_for, triggered_at, alarm_mode, action, snooze_count, note, created_at)",
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ].join("\n")).run(logId, setting.id, setting.prayerKey, setting.displayName, scheduledFor, triggeredAt, setting.alarmMode, "triggered", snoozeCount, null, triggeredAt);

    const audioStatus = this.audio.getStatus(setting.audioKey);
    const prayerNotes = this.settings.getPrayerNotes();
    const prayerGuides = this.settings.getPrayerGuides();
    const content = ibadahContent[setting.prayerKey as IbadahContentKey] ?? {
      caraSingkat: "Tunaikan " + setting.displayName + " sesuai tuntunan.",
      kenapaDikerjakan: "Ibadah ini menjadi jeda untuk kembali mengingat Allah."
    };
    const activeEvent: ActiveAlarmEvent = {
      alarmLogId: logId,
      setting,
      scheduledFor,
      snoozeCount,
      audio: { ...audioStatus, url: this.audio.getAudioUrl(setting.audioKey) },
      content: applyPrayerGuide(content, setting.prayerKey, prayerGuides, prayerNotes),
      rawatibReminders: getRawatibRemindersForFardhu(setting.prayerKey, this.listSettings(), prayerNotes, prayerGuides)
    };

    this.activeEvents.set(logId, activeEvent);
    if (setting.alarmMode === "paksa") {
      this.logForceMode(logId, "overlay_shown", null);
    }
    this.createAlarmWindow(activeEvent);
    return activeEvent;
  }

  getActiveEvent(alarmLogId: string): ActiveAlarmEvent | null {
    return this.activeEvents.get(alarmLogId) ?? null;
  }

  acknowledge(alarmLogId: string, action: AlarmAction, sender?: WebContents, reason: string | null = null): void {
    const activeEvent = this.activeEvents.get(alarmLogId);
    if (!activeEvent) return;

    const now = new Date().toISOString();
    const logId = "alarm-log-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    this.db.prepare([
      "INSERT INTO alarm_logs (id, alarm_setting_id, prayer_key, display_name, scheduled_for, triggered_at, alarm_mode, action, snooze_count, note, created_at)",
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ].join("\n")).run(
      logId,
      activeEvent.setting.id,
      activeEvent.setting.prayerKey,
      activeEvent.setting.displayName,
      activeEvent.scheduledFor,
      now,
      activeEvent.setting.alarmMode,
      action,
      activeEvent.snoozeCount,
      reason,
      now
    );

    if (activeEvent.setting.alarmMode === "paksa") {
      this.logForceMode(alarmLogId, action === "emergency_exit" ? "emergency_exit" : action, reason);
    }

    if (action === "start_prayer") {
      return;
    }

    this.activeEvents.delete(alarmLogId);
    const window = sender ? BrowserWindow.fromWebContents(sender) : null;
    if (window && !window.isDestroyed()) window.close();

    if (action === "snooze" && activeEvent.setting.alarmMode !== "paksa" && activeEvent.snoozeCount < activeEvent.setting.snoozeLimit) {
      const timerKey = activeEvent.setting.id + ":" + Date.now();
      const timer = setTimeout(() => {
        this.snoozeTimers.delete(timerKey);
        void this.openAlarm(activeEvent.setting, dayjs().format("YYYY-MM-DDTHH:mm:ss"), activeEvent.snoozeCount + 1);
      }, 5 * 60 * 1000);
      this.snoozeTimers.set(timerKey, timer);
    }
  }

  async triggerTest(prayerKey: string): Promise<ActiveAlarmEvent> {
    const setting = this.getSettingByPrayerKey(prayerKey);
    if (!setting) throw new Error("Alarm tidak ditemukan.");
    const scheduledFor = this.getScheduledForSetting(setting);
    return this.openAlarm(setting, scheduledFor);
  }

  private getScheduledForSetting(setting: AlarmSetting): string {
    const todayStr = dayjs().format("YYYY-MM-DD");
    try {
      const row = this.db.prepare("SELECT * FROM prayer_schedules ORDER BY fetched_at DESC LIMIT 1").get() as Record<string, string> | undefined;
      if (row) {
        const scheduleDate = row.schedule_date || todayStr;
        if (setting.reminderType === "schedule_time" && row[setting.prayerKey]) {
          return `${scheduleDate}T${row[setting.prayerKey]}:00`;
        }
        if (setting.reminderType === "fixed_time" && setting.fixedTime) {
          return `${scheduleDate}T${setting.fixedTime}:00`;
        }
        if ((setting.reminderType === "relative_before" || setting.reminderType === "relative_after") && setting.relativeTo && row[setting.relativeTo]) {
          const baseTime = dayjs(`${scheduleDate} ${row[setting.relativeTo]}`, "YYYY-MM-DD HH:mm");
          return baseTime.add(setting.offsetMinutes ?? 0, "minute").format("YYYY-MM-DDTHH:mm:ss");
        }
      }
    } catch {
      // Fallback
    }
    if (setting.fixedTime) {
      return `${todayStr}T${setting.fixedTime}:00`;
    }
    return dayjs().format("YYYY-MM-DDTHH:mm:ss");
  }

  private createAlarmWindow(activeEvent: ActiveAlarmEvent): void {
    const isTegas = activeEvent.setting.alarmMode === "tegas";
    const isPaksa = activeEvent.setting.alarmMode === "paksa";
    const window = new BrowserWindow({
      width: isPaksa ? 1280 : 740,
      height: isPaksa ? 720 : 700,
      minWidth: isPaksa ? 960 : 620,
      minHeight: isPaksa ? 640 : 520,
      title: "Ibadah Dulu - " + activeEvent.setting.displayName,
      backgroundColor: isPaksa ? "#141915" : "#FFFFFF",
      alwaysOnTop: isTegas || isPaksa,
      fullscreen: isPaksa,
      autoHideMenuBar: true,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        preload: this.preloadPath
      }
    });
    window.loadFile(this.rendererPath, { query: { view: "alarm", alarmLogId: activeEvent.alarmLogId } });
    if (isTegas || isPaksa) window.setAlwaysOnTop(true, "screen-saver");
    if (isPaksa) window.setFullScreen(true);
    window.on("closed", () => {
      this.activeEvents.delete(activeEvent.alarmLogId);
    });
  }

  private logForceMode(alarmLogId: string, eventType: string, reason: string | null): void {
    const now = new Date().toISOString();
    const id = "force-log-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    this.db.prepare([
      "INSERT INTO force_mode_logs (id, alarm_log_id, event_type, reason, created_at)",
      "VALUES (?, ?, ?, ?, ?)"
    ].join("\n")).run(id, alarmLogId, eventType, reason, now);
  }
}

function mapSetting(row: AlarmSettingRow): AlarmSetting {
  return {
    id: row.id,
    prayerKey: row.prayer_key,
    displayName: row.display_name,
    category: row.category,
    enabled: row.enabled === 1,
    rakaat: row.rakaat,
    alarmMode: row.alarm_mode,
    audioKey: row.audio_key,
    reminderType: row.reminder_type,
    fixedTime: row.fixed_time,
    relativeTo: row.relative_to,
    offsetMinutes: row.offset_minutes,
    snoozeLimit: row.snooze_limit,
    quietDurationMinutes: row.quiet_duration_minutes,
    showOnDashboard: row.show_on_dashboard === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapLog(row: AlarmLogRow): AlarmLog {
  return {
    id: row.id,
    alarmSettingId: row.alarm_setting_id,
    prayerKey: row.prayer_key,
    displayName: row.display_name,
    scheduledFor: row.scheduled_for,
    triggeredAt: row.triggered_at,
    alarmMode: row.alarm_mode,
    action: row.action,
    snoozeCount: row.snooze_count,
    note: row.note,
    createdAt: row.created_at
  };
}
