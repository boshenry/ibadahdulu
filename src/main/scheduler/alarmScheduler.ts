import dayjs, { type Dayjs } from "dayjs";
import type Database from "better-sqlite3";
import type { AlarmSetting, PrayerSchedule, TodayScheduleResult } from "../../shared/types.js";
import { AlarmService } from "../services/alarmService.js";
import { ScheduleService } from "../services/scheduleService.js";

const scheduleKeys = ["subuh", "dzuhur", "ashar", "maghrib", "isya"] as const;
type ScheduleKey = (typeof scheduleKeys)[number];

export class AlarmScheduler {
  private readonly timers = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly db: Database.Database,
    private readonly schedules: ScheduleService,
    private readonly alarms: AlarmService
  ) {}

  start(): void {
    this.reschedule();
  }

  reschedule(): void {
    this.clearTimers();
    const today = this.schedules.getToday();
    if (!today.schedule) return;

    for (const setting of this.alarms.getEnabledSettings()) {
      if (isRawatibSetting(setting.prayerKey)) continue;
      const scheduledAt = getScheduledAt(setting, today.schedule);
      if (!scheduledAt?.isValid()) continue;
      const scheduledFor = scheduledAt.format("YYYY-MM-DDTHH:mm:ss");
      if (scheduledAt.isBefore(dayjs())) {
        if (!this.hasAction(setting.prayerKey, scheduledFor, ["triggered", "missed"])) {
          this.alarms.logMissed(setting, scheduledFor);
        }
        continue;
      }
      if (this.hasAction(setting.prayerKey, scheduledFor, ["triggered"])) continue;
      const delay = scheduledAt.diff(dayjs());
      const timer = setTimeout(() => {
        this.timers.delete(setting.prayerKey);
        void this.alarms.openAlarm(setting, scheduledFor);
      }, delay);
      this.timers.set(setting.prayerKey, timer);
    }
  }

  getDebugState(): { activeTimers: string[]; today: TodayScheduleResult } {
    return { activeTimers: Array.from(this.timers.keys()), today: this.schedules.getToday() };
  }

  private hasAction(prayerKey: string, scheduledFor: string, actions: string[]): boolean {
    const placeholders = actions.map(() => "?").join(", ");
    const row = this.db.prepare("SELECT id FROM alarm_logs WHERE prayer_key = ? AND scheduled_for = ? AND action IN (" + placeholders + ") LIMIT 1")
      .get(prayerKey, scheduledFor, ...actions);
    return Boolean(row);
  }

  private clearTimers(): void {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
  }
}

export function getScheduledAt(setting: AlarmSetting, schedule: PrayerSchedule): Dayjs | null {
  if (setting.reminderType === "schedule_time" && isScheduleKey(setting.prayerKey)) {
    return atScheduleTime(schedule, schedule[setting.prayerKey]);
  }

  if (setting.reminderType === "fixed_time" && setting.fixedTime) {
    return atScheduleTime(schedule, setting.fixedTime);
  }

  if ((setting.reminderType === "relative_before" || setting.reminderType === "relative_after") && setting.relativeTo && isScheduleKey(setting.relativeTo)) {
    const base = atScheduleTime(schedule, schedule[setting.relativeTo]);
    return base.add(setting.offsetMinutes ?? 0, "minute");
  }

  return null;
}

function atScheduleTime(schedule: PrayerSchedule, time: string): Dayjs {
  return dayjs(schedule.scheduleDate + " " + time, "YYYY-MM-DD HH:mm");
}

function isScheduleKey(value: string): value is ScheduleKey {
  return scheduleKeys.includes(value as ScheduleKey);
}

function isRawatibSetting(prayerKey: string): boolean {
  return prayerKey.startsWith("rawatib_");
}
