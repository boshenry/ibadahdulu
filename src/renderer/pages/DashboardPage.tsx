import dayjs from "dayjs";
import { applyPrayerGuide, ibadahContent, type IbadahContentKey } from "../../shared/ibadahContent";
import { useEffect, useMemo, useState } from "react";
import mosqueHero from "../assets/mosque-hero.png";
import type { AlarmSetting, AppSettings, PrayerKey, TodayScheduleResult } from "../../shared/types";

const prayerLabels: Record<PrayerKey, string> = {
  subuh: "Subuh",
  dzuhur: "Dzuhur",
  ashar: "Ashar",
  maghrib: "Maghrib",
  isya: "Isya"
};

const prayerOrder: PrayerKey[] = ["subuh", "dzuhur", "ashar", "maghrib", "isya"];

type IconName = "refresh" | "bell" | "pin" | "external" | "calendar" | "star" | "quote" | "edit" | "spark" | "speaker" | "tray" | "chevron";

interface DashboardItem {
  key: string;
  label: string;
  time: string;
  target: dayjs.Dayjs;
  category: "wajib" | "sunnah";
  detail: string;
}

interface Props {
  today: TodayScheduleResult | null;
  message: string | null;
  setToday: (today: TodayScheduleResult | null) => void;
  setMessage: (message: string | null) => void;
  setLoading: (loading: boolean) => void;
  onOpenAlarm: () => void;
  onOpenSettings: () => void;
}

export function DashboardPage({ today, message, setToday, setMessage, setLoading, onOpenAlarm, onOpenSettings }: Props) {
  const [alarmSettings, setAlarmSettings] = useState<AlarmSetting[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [now, setNow] = useState(() => dayjs());
  const cityLabel = today?.location?.cityName ?? "Pilih lokasi";
  const provinceLabel = today?.location?.provinceName ?? "Provinsi belum dipilih";
  const needsLocation = today?.status === "missing-location" || !today?.location;
  const dashboardItems = useMemo(() => getDashboardItems(today, alarmSettings), [today, alarmSettings]);
  const nextItem = useMemo(() => getNextItem(dashboardItems, now), [dashboardItems, now]);
  const nextGuide = useMemo(() => getNextGuide(nextItem, settings), [nextItem, settings]);
  const activeWajibCount = alarmSettings.filter((setting) => setting.category === "wajib" && setting.enabled).length;
  const activeAlarmCount = alarmSettings.filter((setting) => setting.enabled).length;
  const rawatibCount = alarmSettings.filter((setting) => setting.enabled && isRawatibSetting(setting.prayerKey)).reduce((total, setting) => total + setting.rakaat, 0);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(dayjs()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    window.ibadahDulu.alarm.listSettings()
      .then((settings) => { if (active) setAlarmSettings(settings); })
      .catch((error) => { if (active) setMessage(error instanceof Error ? error.message : "Gagal memuat pengaturan alarm."); });
    return () => { active = false; };
  }, [setMessage]);

  useEffect(() => {
    let active = true;
    window.ibadahDulu.settings.get()
      .then((value) => { if (active) setSettings(value); })
      .catch(() => { if (active) setSettings(null); });
    return () => { active = false; };
  }, []);

  async function refreshToday() {
    setLoading(true);
    try {
      const [result, settings] = await Promise.all([
        window.ibadahDulu.schedule.refreshToday(),
        window.ibadahDulu.alarm.listSettings()
      ]);
      setToday(result);
      setAlarmSettings(settings);
      setMessage(result.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Refresh jadwal gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard-console reference-dashboard">
      <section className="reference-dashboard-grid" aria-label="Ringkasan jadwal hari ini">
        <article className="reference-hero-card">
          <div className="hero-copy-block">
            <p className="eyebrow">Ibadah berikutnya</p>
            <h1>{nextItem ? nextItem.label : "Belum tersedia"}</h1>
            <div className="hero-time-block">
              <strong>{nextItem?.time ?? "--:--"}</strong>
              <span>{nextItem ? formatHeroCountdown(nextItem.target.diff(now)) : "-- jam -- menit -- detik lagi"}</span>
            </div>
            <div className="quran-quote">               <Icon name="quote" />               <div>                 <p>"Maka celakalah bagi orang-orang yang salat, yaitu mereka yang lalai dari salatnya." <span>(QS. Al-Ma'un: 4-5)</span></p>                 <p>"Dirikanlah sholat, karena sholat itu mencegah dari perbuatan keji dan mungkar." <span>(QS. Al-Ankabut: 45)</span></p>               </div>             </div>
          </div>

          <img className="mosque-hero-image" src={mosqueHero} alt="Masjid dengan kubah dan menara dalam suasana pagi" />
          <div className="location-floating-card">
            <p><Icon name="pin" /> Lokasi Anda</p>
            <strong>{cityLabel}</strong>
            <span>{provinceLabel}</span>
            <button className="location-detail-button" onClick={onOpenSettings}>
              <Icon name="external" />
              Lihat detail lokasi
              <Icon name="chevron" />
            </button>
          </div>
          {message ? <div className="notice dashboard-notice">{message}</div> : null}
        </article>

        <aside className="reference-card quick-card" aria-label="Aksi cepat">
          <h2>Aksi cepat</h2>
          <div className="reference-action-list">
            <button className="reference-action" onClick={needsLocation ? onOpenSettings : refreshToday}>
              <span className="action-icon"><Icon name={needsLocation ? "pin" : "refresh"} /></span>
              <span><strong>{needsLocation ? "Atur lokasi" : "Refresh jadwal"}</strong><small>{needsLocation ? "Pilih kota untuk mulai" : "Ambil jadwal terbaru"}</small></span>
              <Icon name="chevron" />
            </button>
            <button className="reference-action" onClick={onOpenAlarm}>
              <span className="action-icon"><Icon name="bell" /></span>
              <span><strong>Atur alarm</strong><small>Kelola alarm wajib & sunnah</small></span>
              <Icon name="chevron" />
            </button>
            <button className="reference-action" onClick={onOpenSettings}>
              <span className="action-icon"><Icon name="pin" /></span>
              <span><strong>Lokasi</strong><small>Ubah provinsi & kota</small></span>
              <Icon name="chevron" />
            </button>
          </div>
        </aside>
      </section>

      <section className="reference-lower-grid">
        <div className="reference-card schedule-reference-card">
          <div className="reference-section-title">
            <p className="eyebrow">Jadwal hari ini</p>
            <p className="schedule-date"><Icon name="calendar" /> {dayjs().format("dddd, D MMMM YYYY")}</p>
          </div>
          {today?.schedule ? <PrayerTimeline items={dashboardItems} now={now} /> : <EmptySchedule needsLocation={needsLocation} onOpenSettings={onOpenSettings} />}
        </div>

        <aside className="reference-side-stack">
          <section className="reference-card summary-card">
            <h2>Rangkuman hari ini</h2>
            <div className="summary-grid">
              <div><Icon name="calendar" /><strong>{prayerOrder.length + dashboardItems.filter((item) => item.category === "sunnah").length}</strong><span>Waktu Sholat</span></div>
              <div><Icon name="star" /><strong>{rawatibCount || 12}</strong><span>Rawatib Rekomendasi</span></div>
              <div><Icon name="bell" /><strong>{activeAlarmCount}</strong><span>Alarm Aktif</span></div>
            </div>
          </section>

          <section className="reference-card daily-note-card guide-summary-card">             <div className="note-head"><h2>Panduan ringkas</h2><span className="guide-context">{nextGuide.title}</span></div>             {nextGuide.kind === "guide" ? (               <>                 <div className="daily-quote guide-summary-row"><Icon name="quote" /><p>{nextGuide.caraSingkat}</p></div>                 <div className="daily-tip guide-summary-row"><p><Icon name="spark" /> Kenapa dikerjakan</p><span>{nextGuide.kenapaDikerjakan}</span></div>                 {nextGuide.catatan ? <p className="guide-summary-note">{nextGuide.catatan}</p> : null}               </>             ) : (               <div className="daily-quote guide-summary-row"><Icon name="quote" /><p>{nextGuide.text}</p></div>             )}           </section>
        </aside>
      </section>

      <footer className="reference-status-strip">
        <span><Icon name="speaker" /> Audio Subuh: Adzan_Subuh.wav · Lainnya: Adzan.wav</span>
        <span><Icon name="bell" /> Mode: {alarmSettings.find((setting) => setting.prayerKey === "subuh")?.alarmMode === "paksa" ? "PAKSA (opt-in)" : "Normal"}</span>
        <span><Icon name="tray" /> Aplikasi berjalan di system tray</span>
        <strong>{activeWajibCount}/5 alarm wajib</strong>
      </footer>
    </div>
  );
}

type NextGuide =
  | { kind: 'guide'; title: string; caraSingkat: string; kenapaDikerjakan: string; catatan?: string }
  | { kind: 'verse'; title: string; text: string };

const fallbackNextGuide: NextGuide = {
  kind: 'verse',
  title: 'Pengingat sholat',
  text: 'Sesungguhnya salat itu adalah kewajiban yang ditentukan waktunya atas orang-orang yang beriman. (QS. An-Nisa: 103)'
};

function getNextGuide(item: DashboardItem | null, settings: AppSettings | null): NextGuide {
  const key = normalizeContentKey(item?.key);
  if (!item || !key) return fallbackNextGuide;
  const content = ibadahContent[key];
  if (!content) return fallbackNextGuide;
  const applied = settings ? applyPrayerGuide(content, key, settings.prayerGuides, settings.prayerNotes) : content;
  return {
    kind: 'guide',
    title: item.label,
    caraSingkat: applied.caraSingkat,
    kenapaDikerjakan: applied.kenapaDikerjakan,
    catatan: applied.catatan
  };
}

function normalizeContentKey(key: string | undefined): IbadahContentKey | null {
  if (!key) return null;
  if (key in ibadahContent) return key as IbadahContentKey;
  if (key.startsWith('rawatib_')) return 'rawatib_qobliyah_dzuhur';
  return null;
}

function PrayerTimeline({ items, now }: { items: DashboardItem[]; now: dayjs.Dayjs }) {
  const nextIndex = items.findIndex((item) => now.isBefore(item.target));

  return (
    <div className="reference-timeline">
      {items.map((item, index) => {
        const isNext = index === nextIndex;
        const status = isNext ? formatRemaining(item.target.diff(now)) : now.isAfter(item.target) ? "Sudah lewat" : formatRemaining(item.target.diff(now));
        return (
          <div className={`reference-row ${isNext ? "is-next" : ""}`} key={item.key}>
            <div className="row-stage">{index === nextIndex ? "Berikutnya" : nextIndex >= 0 && index === nextIndex + 1 ? "Sesudahnya" : ""}</div>
            <span className={`prayer-orb orb-${item.category}`} aria-hidden="true"><Icon name={item.category === "wajib" ? "bell" : "spark"} /></span>
            <div className="row-name"><strong>{item.label}</strong><small>{item.detail}</small></div>
            <time>{item.time}</time>
            <span className="row-remaining">{isNext ? <i /> : null}{status}</span>
            <Icon name="chevron" />
          </div>
        );
      })}
    </div>
  );
}

function EmptySchedule({ needsLocation, onOpenSettings }: { needsLocation: boolean; onOpenSettings: () => void }) {
  return (
    <div className="empty-state flagship-empty">
      <h3>{needsLocation ? "Mulai dari lokasi" : "Jadwal belum tersedia"}</h3>
      <p>{needsLocation ? "Pilih provinsi dan kabupaten/kota dulu agar aplikasi bisa mengambil jadwal sholat yang tepat." : "Sambungkan internet lalu refresh jadwal. Jika sudah pernah tersimpan, aplikasi akan memakai cache saat offline."}</p>
      <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginTop: "12px" }}>
        {needsLocation ? <button className="primary" onClick={onOpenSettings}>Pilih lokasi sekarang</button> : null}
        <button className="secondary" onClick={() => void window.ibadahDulu.app.relaunch()}>Restart Aplikasi</button>
      </div>
    </div>
  );
}

function getDashboardItems(today: TodayScheduleResult | null, alarmSettings: AlarmSetting[]): DashboardItem[] {
  if (!today?.schedule) return [];
  const scheduleDate = today.schedule.scheduleDate;
  const wajibItems = prayerOrder.map((key) => createDashboardItem(key, prayerLabels[key], today.schedule?.[key] ?? "", "wajib", `${rakaatForPrayer(key)} rakaat - ${key === "subuh" ? "Adzan Subuh" : "Adzan Umum"}`, scheduleDate));
  const sunnahItems = alarmSettings
    .filter((setting) => setting.category === "sunnah" && setting.showOnDashboard && !isRawatibSetting(setting.prayerKey))
    .map((setting) => createSunnahItem(setting, today))
    .filter((item): item is DashboardItem => item !== null);
  return [...wajibItems, ...sunnahItems].sort((a, b) => a.target.valueOf() - b.target.valueOf());
}

function isRawatibSetting(prayerKey: string): boolean {
  return prayerKey.startsWith("rawatib_");
}

function createSunnahItem(setting: AlarmSetting, today: TodayScheduleResult): DashboardItem | null {
  if (!today.schedule) return null;
  if (setting.reminderType === "fixed_time" && setting.fixedTime) {
    return createDashboardItem(setting.prayerKey, setting.displayName, setting.fixedTime, "sunnah", `${setting.rakaat} rakaat - Doa ${setting.displayName}`, today.schedule.scheduleDate);
  }
  if ((setting.reminderType === "relative_before" || setting.reminderType === "relative_after") && setting.relativeTo) {
    const relativeTo = setting.relativeTo as PrayerKey;
    const baseTime = today.schedule[relativeTo];
    if (!baseTime) return null;
    const time = targetFromTime(baseTime, today.schedule.scheduleDate).add(setting.offsetMinutes ?? 0, "minute").format("HH:mm");
    return createDashboardItem(setting.prayerKey, setting.displayName, time, "sunnah", `${setting.rakaat} rakaat - Reminder`, today.schedule.scheduleDate);
  }
  return null;
}

function createDashboardItem(key: string, label: string, time: string, category: DashboardItem["category"], detail: string, scheduleDate: string): DashboardItem {
  return { key, label, time, category, detail, target: targetFromTime(time, scheduleDate) };
}

function getNextItem(items: DashboardItem[], now: dayjs.Dayjs): DashboardItem | null {
  const nextToday = items.find((item) => now.isBefore(item.target));
  if (nextToday) return nextToday;
  const firstTomorrow = items[0];
  return firstTomorrow ? { ...firstTomorrow, target: firstTomorrow.target.add(1, "day") } : null;
}

function targetFromTime(time: string, scheduleDate: string): dayjs.Dayjs {
  const [hour, minute] = time.split(":").map(Number);
  return dayjs(scheduleDate).hour(Number.isFinite(hour) ? hour : 0).minute(Number.isFinite(minute) ? minute : 0).second(0).millisecond(0);
}

function formatHeroCountdown(milliseconds: number): string {
  const countdown = splitCountdown(milliseconds);
  return countdown.main + " " + countdown.tail;
}

function splitCountdown(milliseconds: number): { main: string; tail: string } {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { main: `${hours} jam ${minutes} menit`, tail: `${seconds} detik lagi` };
}

function formatRemaining(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours === 0) return `${minutes} menit lagi`;
  return `${hours} jam ${minutes} menit lagi`;
}

function rakaatForPrayer(key: PrayerKey): number {
  if (key === "subuh") return 2;
  if (key === "maghrib") return 3;
  return 4;
}

function Icon({ name }: { name: IconName }) {
  switch (name) {
    case "chevron": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>;
    case "refresh": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></svg>;
    case "bell": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>;
    case "pin": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21s7-5.2 7-11a7 7 0 0 0-14 0c0 5.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case "external": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M14 4h6v6" /><path d="m10 14 10-10" /><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5" /></svg>;
    case "calendar": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z" /></svg>;
    case "star": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="m12 3 2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.4-4.2 6-.9Z" /></svg>;
    case "quote": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M9 7H5v6h4v4l3-4V7Z" /><path d="M19 7h-4v6h4v4l3-4V7Z" /></svg>;
    case "edit": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20h4l11-11-4-4L4 16v4Z" /><path d="m14 6 4 4" /></svg>;
    case "spark": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="m12 3 1.7 5.1L19 10l-5.3 1.9L12 17l-1.7-5.1L5 10l5.3-1.9Z" /></svg>;
    case "speaker": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M16 9.5a4 4 0 0 1 0 5" /></svg>;
    case "tray": return <svg className="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 14h4l2 3h4l2-3h4" /><path d="M5 4h14v16H5Z" /></svg>;
  }
}



