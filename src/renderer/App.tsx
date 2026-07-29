import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import packageInfo from "../../package.json";
import type { TodayScheduleResult } from "../shared/types";
import { AboutPage } from "./pages/AboutPage";
import { AlarmPage } from "./pages/AlarmPage";
import { AlarmPopupPage } from "./pages/AlarmPopupPage";
import { DashboardPage } from "./pages/DashboardPage";
import { GuidePage } from "./pages/GuidePage";
import { SettingsPage } from "./pages/SettingsPage";

type Page = "dashboard" | "alarm" | "panduan" | "settings" | "tentang";
type IconName = "home" | "bell" | "book" | "pin" | "gear" | "check" | "sun" | "mihrab" | "refresh";

const pageLabels: Record<Page, string> = {
  dashboard: "Dashboard",
  alarm: "Alarm",
  panduan: "Panduan",
  settings: "Lokasi",
  tentang: "Tentang"
};

const pageIcons: Record<Page, IconName> = {
  dashboard: "home",
  alarm: "bell",
  panduan: "book",
  settings: "pin",
  tentang: "gear"
};

function App() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("view") === "alarm") {
    return <AlarmPopupPage alarmLogId={params.get("alarmLogId") ?? ""} />;
  }

  const [page, setPage] = useState<Page>("dashboard");
  const [today, setToday] = useState<TodayScheduleResult | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [clock, setClock] = useState(() => new Date());
  const [dateTick, setDateTick] = useState(() => dateKey(new Date()));
  const lastAutoRefreshRef = useRef<string | null>(null);

  const locationLabel = useMemo(() => {
    if (!today?.location) return "Lokasi belum dipilih";
    return `${today.location.cityName}, ${today.location.provinceName}`;
  }, [today]);

  const loadToday = useCallback(async () => {
    const result = await window.ibadahDulu.schedule.refreshToday();
    setToday(result);
    setMessage(result.message);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setDateTick(dateKey(new Date())), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!window.ibadahDulu) {
      setMessage("Bridge aplikasi gagal dimuat. Tutup aplikasi lalu buka lagi. Jika masih terjadi, gunakan build terbaru.");
      setLoading(false);
      return;
    }

    async function bootstrapApp() {
      try {
        const bootstrap = await window.ibadahDulu.app.bootstrap();
        setToday(bootstrap.today);
        setMessage(bootstrap.today.message);

        if (bootstrap.today.status === "missing-location") {
          setPage("settings");
        }
      } catch (error: unknown) {
        setMessage(error instanceof Error ? error.message : "Aplikasi gagal dimuat.");
      } finally {
        setLoading(false);
      }
    }

    void bootstrapApp();
  }, []);

  useEffect(() => {
    const locationId = today?.location?.id;
    const scheduleDate = today?.schedule?.scheduleDate;
    if (loading || !locationId || scheduleDate === dateTick) return;

    const refreshKey = locationId + ":" + dateTick;
    if (lastAutoRefreshRef.current === refreshKey) return;
    lastAutoRefreshRef.current = refreshKey;

    let cancelled = false;
    setLoading(true);
    window.ibadahDulu.schedule.refreshToday()
      .then((result) => {
        if (cancelled) return;
        setToday(result);
        setMessage(result.message);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setMessage(error instanceof Error ? error.message : "Refresh jadwal otomatis gagal.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dateTick, loading, today?.location?.id, today?.schedule?.scheduleDate]);

  return (
    <div className="shell flagship-shell reference-shell">
      <header className="app-commandbar reference-topbar">
        <div className="app-brand reference-brand" aria-label="Ibadah Dulu">
          <span className="brand-mark"><Icon name="mihrab" /></span>
          <div>
            <strong>Ibadah Dulu</strong>
            <small>Reminder sholat untuk deep worker</small>
          </div>
        </div>

        <nav className="nav command-tabs reference-tabs" aria-label="Navigasi utama">
          {(["dashboard", "alarm", "panduan", "settings"] as Page[]).map((item) => (
            <button className={page === item ? "active" : ""} key={item} onClick={() => setPage(item)}>
              <Icon name={pageIcons[item]} />
              <span>{pageLabels[item]}</span>
            </button>
          ))}
        </nav>

        <div className="command-status reference-status">
          <div className="status-chip ready-chip">
            <Icon name="check" />
            <div>
              <strong>{statusLabel(today?.status)}</strong>
              <span>Terakhir update {today?.schedule?.fetchedAt ? formatTime(new Date(today.schedule.fetchedAt)) : "--:--"}</span>
            </div>
          </div>
          <div className="status-chip clock-chip">
            <Icon name="sun" />
            <div>
              <strong>{formatDate(clock)}</strong>
              <span>{formatTime(clock)} WIB</span>
            </div>
          </div>
          <div className="status-actions">
            <div role="button" tabIndex={0} className="settings-gear" aria-label="Restart Aplikasi" title="Restart Aplikasi" onClick={() => void window.ibadahDulu.app.relaunch()}><Icon name="refresh" /></div>
            <div role="button" tabIndex={0} className="settings-gear" aria-label="Tentang aplikasi" title="Tentang Aplikasi" onClick={() => setPage("tentang")}><Icon name="gear" /></div>
          </div>
        </div>
      </header>

      <main className="content app-main reference-main">
        {loading ? <section className="panel loading-panel"><p>Menyiapkan jadwal dan alarm...</p></section> : null}
        {!loading && page === "dashboard" ? (
          <DashboardPage
            today={today}
            message={message}
            setToday={setToday}
            setMessage={setMessage}
            setLoading={setLoading}
            onOpenAlarm={() => setPage("alarm")}
            onOpenSettings={() => setPage("settings")}
          />
        ) : null}
        {!loading && page === "alarm" ? <AlarmPage /> : null}
        {!loading && page === "panduan" ? <GuidePage /> : null}
        {!loading && page === "settings" ? <SettingsPage onLocationSaved={async () => { await loadToday(); setPage("dashboard"); }} /> : null}
        {!loading && page === "tentang" ? <AboutPage /> : null}
      </main>
    </div>
  );
}

function statusLabel(status: TodayScheduleResult["status"] | undefined): string {
  switch (status) {
    case "ready": return "Jadwal siap";
    case "offline-cache": return "Cache offline";
    case "missing-location": return "Butuh lokasi";
    case "missing-schedule": return "Butuh refresh";
    default: return "Memuat";
  }
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);
}

function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(date).replace(/\./g, ":");
}

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Icon({ name }: { name: IconName }) {
  switch (name) {
    case "home": return <svg aria-hidden="true" className="ui-icon" viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.8V21h14V9.8" /><path d="M9.5 21v-6h5v6" /></svg>;
    case "bell": return <svg aria-hidden="true" className="ui-icon" viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>;
    case "book": return <svg aria-hidden="true" className="ui-icon" viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H7a3 3 0 0 0-3 3z" /><path d="M4 5.5V22" /><path d="M8 7h8" /></svg>;
    case "pin": return <svg aria-hidden="true" className="ui-icon" viewBox="0 0 24 24"><path d="M12 21s7-5.2 7-11a7 7 0 0 0-14 0c0 5.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case "gear": return <svg aria-hidden="true" className="ui-icon" viewBox="0 0 24 24"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>;
    case "check": return <svg aria-hidden="true" className="ui-icon" viewBox="0 0 24 24"><path d="m5 12 4 4 10-10" /></svg>;
    case "sun": return <svg aria-hidden="true" className="ui-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5" /><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" /></svg>;
    case "mihrab": return <svg aria-hidden="true" className="ui-icon" viewBox="0 0 24 24"><path d="M5 21h14" /><path d="M7 21V10a5 5 0 0 1 10 0v11" /><path d="M10 21v-8a2 2 0 0 1 4 0v8" /><path d="M12 2v3" /><path d="M9.5 5.5 12 3l2.5 2.5" /></svg>;
    case "refresh": return <svg aria-hidden="true" className="ui-icon" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>;
  }
}

export default App;



