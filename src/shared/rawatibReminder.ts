import type { AlarmSetting, PrayerKey, RawatibReminder, RawatibTiming } from "./types.js";
import { applyPrayerGuide, ibadahContent, type IbadahContentKey, type IbadahGuideOverrides } from "./ibadahContent.js";

export interface PrayerPackageSummary {
  title: string;
  totalRakaat: number;
  breakdown: string;
  hasRawatib: boolean;
}

const rawatibByFardhu: Record<PrayerKey, Array<{ prayerKey: IbadahContentKey; timing: RawatibTiming }>> = {
  subuh: [{ prayerKey: "rawatib_qobliyah_subuh", timing: "before" }],
  dzuhur: [
    { prayerKey: "rawatib_qobliyah_dzuhur", timing: "before" },
    { prayerKey: "rawatib_badiyah_dzuhur", timing: "after" }
  ],
  ashar: [],
  maghrib: [{ prayerKey: "rawatib_badiyah_maghrib", timing: "after" }],
  isya: [{ prayerKey: "rawatib_badiyah_isya", timing: "after" }]
};

export function getRawatibRemindersForFardhu(fardhuKey: string, settings: AlarmSetting[], notes: Record<string, string>, guides: IbadahGuideOverrides = {}): RawatibReminder[] {
  if (!isPrayerKey(fardhuKey)) return [];
  const settingsByPrayerKey = new Map(settings.map((setting) => [setting.prayerKey, setting]));
  return rawatibByFardhu[fardhuKey].flatMap(({ prayerKey, timing }) => {
    const setting = settingsByPrayerKey.get(prayerKey);
    if (!setting || !setting.enabled || setting.category !== "sunnah") return [];
    const content = applyPrayerGuide(ibadahContent[prayerKey], prayerKey, guides, notes);
    return [{
      prayerKey,
      displayName: setting.displayName,
      timing,
      rakaat: setting.rakaat,
      caraSingkat: content.caraSingkat,
      kenapaDikerjakan: content.kenapaDikerjakan,
      catatan: content.catatan
    }];
  });
}

export function getPrayerPackageSummary(
  fardhuName: string,
  fardhuRakaat: number,
  reminders: Array<Pick<RawatibReminder, "displayName" | "rakaat">>
): PrayerPackageSummary {
  const fardhuBreakdown = "Fardhu " + fardhuName + " " + fardhuRakaat + " rakaat";
  if (reminders.length === 0) {
    return {
      title: fardhuName,
      totalRakaat: fardhuRakaat,
      breakdown: fardhuBreakdown,
      hasRawatib: false
    };
  }

  const rawatibRakaat = reminders.reduce((total, reminder) => total + reminder.rakaat, 0);
  const rawatibBreakdown = reminders
    .map((reminder) => reminder.displayName + " " + reminder.rakaat + " rakaat")
    .join(" + ");

  return {
    title: fardhuName + " + Rawatib",
    totalRakaat: fardhuRakaat + rawatibRakaat,
    breakdown: fardhuBreakdown + " + " + rawatibBreakdown,
    hasRawatib: true
  };
}

function isPrayerKey(value: string): value is PrayerKey {
  return value === "subuh" || value === "dzuhur" || value === "ashar" || value === "maghrib" || value === "isya";
}
