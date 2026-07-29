import assert from "node:assert/strict";
import test from "node:test";

async function importRawatibModule() {
  try {
    return await import("../dist/shared/rawatibReminder.js");
  } catch (error) {
    assert.fail("dist/shared/rawatibReminder.js must export getRawatibRemindersForFardhu");
  }
}

function createSetting(overrides) {
  return {
    id: "alarm-" + overrides.prayerKey,
    prayerKey: overrides.prayerKey,
    displayName: overrides.displayName,
    category: overrides.category ?? "sunnah",
    enabled: overrides.enabled ?? true,
    rakaat: overrides.rakaat ?? 2,
    alarmMode: "normal",
    audioKey: overrides.audioKey ?? "adzan-umum",
    reminderType: overrides.reminderType ?? "relative_after",
    fixedTime: null,
    relativeTo: overrides.relativeTo ?? null,
    offsetMinutes: overrides.offsetMinutes ?? 0,
    snoozeLimit: 3,
    quietDurationMinutes: 10,
    showOnDashboard: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  };
}

test("fardhu popup rawatib context includes enabled qobliyah and badiyah reminders", async () => {
  const { getRawatibRemindersForFardhu } = await importRawatibModule();
  const reminders = getRawatibRemindersForFardhu("dzuhur", [
    createSetting({ prayerKey: "dzuhur", displayName: "Dzuhur", category: "wajib", reminderType: "schedule_time", relativeTo: null, rakaat: 4 }),
    createSetting({ prayerKey: "rawatib_qobliyah_dzuhur", displayName: "Qobliyah Dzuhur", reminderType: "relative_before", relativeTo: "dzuhur", offsetMinutes: -10, rakaat: 4 }),
    createSetting({ prayerKey: "rawatib_badiyah_dzuhur", displayName: "Ba'diyah Dzuhur", reminderType: "relative_after", relativeTo: "dzuhur", offsetMinutes: 10, rakaat: 2 }),
    createSetting({ prayerKey: "rawatib_badiyah_maghrib", displayName: "Ba'diyah Maghrib", reminderType: "relative_after", relativeTo: "maghrib", offsetMinutes: 10, rakaat: 2 }),
    createSetting({ prayerKey: "rawatib_qobliyah_subuh", displayName: "Qobliyah Subuh", enabled: false, reminderType: "relative_before", relativeTo: "subuh", offsetMinutes: -10, rakaat: 2 })
  ], {});

  assert.deepEqual(
    reminders.map((reminder) => ({ prayerKey: reminder.prayerKey, timing: reminder.timing, rakaat: reminder.rakaat })),
    [
      { prayerKey: "rawatib_qobliyah_dzuhur", timing: "before", rakaat: 4 },
      { prayerKey: "rawatib_badiyah_dzuhur", timing: "after", rakaat: 2 }
    ]
  );
  assert.match(reminders[0].kenapaDikerjakan, /Rawatib membantu/);
});

test("fardhu popup rawatib context omits rawatib rows when rawatib is disabled", async () => {
  const { getRawatibRemindersForFardhu } = await importRawatibModule();
  const reminders = getRawatibRemindersForFardhu("isya", [
    createSetting({ prayerKey: "isya", displayName: "Isya", category: "wajib", reminderType: "schedule_time", relativeTo: null, rakaat: 4 }),
    createSetting({ prayerKey: "rawatib_badiyah_isya", displayName: "Ba'diyah Isya", enabled: false, reminderType: "relative_after", relativeTo: "isya", offsetMinutes: 10, rakaat: 2 })
  ], {});

  assert.deepEqual(
    reminders.map((reminder) => ({ prayerKey: reminder.prayerKey, timing: reminder.timing, rakaat: reminder.rakaat })),
    []
  );
});

test("package summary combines fardhu and rawatib into one popup package", async () => {
  const { getPrayerPackageSummary } = await importRawatibModule();
  const summary = getPrayerPackageSummary("Dzuhur", 4, [
    { prayerKey: "rawatib_qobliyah_dzuhur", displayName: "Qobliyah Dzuhur", timing: "before", rakaat: 4, caraSingkat: "", kenapaDikerjakan: "" },
    { prayerKey: "rawatib_badiyah_dzuhur", displayName: "Ba'diyah Dzuhur", timing: "after", rakaat: 2, caraSingkat: "", kenapaDikerjakan: "" }
  ]);

  assert.deepEqual(summary, {
    title: "Dzuhur + Rawatib",
    totalRakaat: 10,
    breakdown: "Qobliyah Dzuhur 4 rakaat + Fardhu Dzuhur 4 rakaat + Ba'diyah Dzuhur 2 rakaat",
    hasRawatib: true
  });
});
