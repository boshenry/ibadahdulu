import assert from "node:assert/strict";
import test from "node:test";
import dayjs from "dayjs";
import { AlarmScheduler } from "../dist/main/scheduler/alarmScheduler.js";

function createSetting(overrides) {
  return {
    id: "alarm-" + overrides.prayerKey,
    prayerKey: overrides.prayerKey,
    displayName: overrides.displayName,
    category: overrides.category ?? "sunnah",
    enabled: true,
    rakaat: overrides.rakaat ?? 2,
    alarmMode: "normal",
    audioKey: overrides.audioKey ?? "adzan-umum",
    reminderType: overrides.reminderType,
    fixedTime: overrides.fixedTime ?? null,
    relativeTo: overrides.relativeTo ?? null,
    offsetMinutes: overrides.offsetMinutes ?? null,
    snoozeLimit: 3,
    quietDurationMinutes: overrides.quietDurationMinutes ?? 10,
    showOnDashboard: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  };
}

test("enabled qobliyah is merged into the paired fardhu alarm instead of opening its own timer", () => {
  const scheduleDate = dayjs().add(1, "day").format("YYYY-MM-DD");
  const schedule = {
    id: "schedule-tomorrow",
    locationId: "location-1",
    cityId: "city-1",
    scheduleDate,
    subuh: "05:00",
    dzuhur: "12:00",
    ashar: "15:00",
    maghrib: "18:00",
    isya: "19:00",
    source: "equran",
    fetchedAt: "2026-01-01T00:00:00.000Z"
  };
  const settings = [
    createSetting({
      prayerKey: "subuh",
      displayName: "Subuh",
      category: "wajib",
      rakaat: 2,
      audioKey: "adzan-subuh",
      reminderType: "schedule_time",
      quietDurationMinutes: 10
    }),
    createSetting({
      prayerKey: "rawatib_qobliyah_subuh",
      displayName: "Qobliyah Subuh",
      reminderType: "relative_after",
      relativeTo: "subuh",
      offsetMinutes: 0,
      quietDurationMinutes: 6
    })
  ];

  const timers = [];
  const opened = [];
  const originalSetTimeout = globalThis.setTimeout;
  const originalClearTimeout = globalThis.clearTimeout;
  globalThis.setTimeout = (callback, delay) => {
    timers.push({ callback, delay });
    return { ref() {}, unref() {}, hasRef() { return true; } };
  };
  globalThis.clearTimeout = () => {};

  try {
    const scheduler = new AlarmScheduler(
      { prepare: () => ({ get: () => undefined }) },
      { getToday: () => ({ location: null, schedule, status: "ready", message: null }) },
      {
        getEnabledSettings: () => settings,
        openAlarm: async (setting, scheduledFor) => {
          opened.push({ prayerKey: setting.prayerKey, scheduledFor });
        }
      }
    );

    scheduler.reschedule();
    timers.sort((a, b) => a.delay - b.delay).forEach((timer) => timer.callback());
  } finally {
    globalThis.setTimeout = originalSetTimeout;
    globalThis.clearTimeout = originalClearTimeout;
  }

  assert.deepEqual(
    opened,
    [
      { prayerKey: "subuh", scheduledFor: scheduleDate + "T05:00:00" }
    ]
  );
});
