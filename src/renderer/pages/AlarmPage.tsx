import { useEffect, useMemo, useState } from "react";
import type { AlarmLog, AlarmMode, AlarmSetting, AudioStatus } from "../../shared/types";

export function AlarmPage() {
  const [settings, setSettings] = useState<AlarmSetting[]>([]);
  const [logs, setLogs] = useState<AlarmLog[]>([]);
  const [audioStatuses, setAudioStatuses] = useState<AudioStatus[]>([]);
  const [rawatibMode, setRawatibMode] = useState<"10" | "12">("12");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [clearingLogs, setClearingLogs] = useState(false);

  const wajibSettings = useMemo(() => settings.filter((setting) => setting.category === "wajib"), [settings]);
  const sunnahSettings = useMemo(() => settings.filter((setting) => setting.category === "sunnah"), [settings]);

  async function loadData() {
    setLoading(true);
    setMessage(null);
    try {
      const [alarmSettings, alarmLogs, statuses, mode] = await Promise.all([
        window.ibadahDulu.alarm.listSettings(),
        window.ibadahDulu.alarm.listLogs(),
        window.ibadahDulu.audio.getStatuses(),
        window.ibadahDulu.alarm.getRawatibMode()
      ]);
      setSettings(alarmSettings);
      setLogs(alarmLogs);
      setAudioStatuses(statuses);
      setRawatibMode(mode);
    } catch {
      setMessage("Data alarm belum bisa dimuat. Coba buka halaman ini lagi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadData(); }, []);

  async function updateSetting(setting: AlarmSetting, patch: Partial<Pick<AlarmSetting, "enabled" | "alarmMode" | "rakaat" | "fixedTime" | "offsetMinutes" | "showOnDashboard">>) {
    try {
      const updated = await window.ibadahDulu.alarm.updateSetting({
        id: setting.id,
        enabled: patch.enabled ?? setting.enabled,
        alarmMode: (patch.alarmMode ?? setting.alarmMode) as AlarmMode,
        rakaat: patch.rakaat,
        fixedTime: patch.fixedTime,
        offsetMinutes: patch.offsetMinutes,
        showOnDashboard: patch.showOnDashboard
      });
      setSettings((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch {
      setMessage("Perubahan alarm belum tersimpan. Coba ulangi.");
    }
  }

  async function updateRawatib(mode: "10" | "12") {
    try {
      const updated = await window.ibadahDulu.alarm.updateRawatibMode(mode);
      setRawatibMode(updated);
      await loadData();
    } catch {
      setMessage("Pilihan rawatib belum tersimpan. Coba ulangi.");
    }
  }

  async function triggerTest(prayerKey: string) {
    try {
      await window.ibadahDulu.alarm.triggerTest(prayerKey);
      const alarmLogs = await window.ibadahDulu.alarm.listLogs();
      setLogs(alarmLogs);
    } catch {
      setMessage("Tes alarm belum bisa dijalankan. Coba ulangi.");
    }
  }

  async function clearLogs() {
    setClearingLogs(true);
    try {
      await window.ibadahDulu.alarm.clearLogs();
      setLogs([]);
      setMessage("Riwayat alarm sudah kosong.");
    } catch {
      setMessage("Riwayat alarm belum bisa dibersihkan. Coba tutup popup alarm yang masih terbuka, lalu ulangi lagi.");
    } finally {
      setClearingLogs(false);
    }
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Alarm</p>
          <h2>Alarm wajib dan sunnah</h2>
        </div>
        <button className="secondary" onClick={loadData}>Refresh</button>
      </header>

      {message ? <div className="notice">{message}</div> : null}
      {loading ? <section className="panel"><p>Memuat alarm...</p></section> : null}

      {!loading ? (
        <>
          <AudioStatusPanel audioStatuses={audioStatuses} />
          <AlarmSettingsSection title="Sholat wajib" description="Subuh memakai suara khusus, lainnya memakai suara umum. Mode PAKSA tetap dipilih manual." settings={wajibSettings} onUpdate={updateSetting} onTest={triggerTest} />

          <section className="panel">
            <div className="section-title">
              <h3>Mode Rawatib</h3>
              <p>Default 12 rakaat</p>
            </div>
            <div className="rawatib-mode-row">
              <span>Jumlah rawatib harian</span>
              <select value={rawatibMode} onChange={(event) => void updateRawatib(event.target.value as "10" | "12")}>
                <option value="12">12 rakaat</option>
                <option value="10">10 rakaat</option>
              </select>
            </div>
          </section>

          <AlarmSettingsSection title="Ibadah sunnah" description="Dhuha, Tahajud, Rawatib, Hajat, dan Taubat" settings={sunnahSettings} onUpdate={updateSetting} onTest={triggerTest} />
          <AlarmLogs logs={logs} onClear={clearLogs} clearing={clearingLogs} />
        </>
      ) : null}
    </div>
  );
}

function AudioStatusPanel({ audioStatuses }: { audioStatuses: AudioStatus[] }) {
  return (
    <section className="panel">
      <div className="section-title">
        <h3>Audio lokal</h3>
        <p>File suara tersimpan di aplikasi ini</p>
      </div>
      <div className="audio-grid">
        {audioStatuses.map((audio) => (
          <div className={`audio-status ${audio.exists ? "ok" : "missing"}`} key={audio.key}>
            <strong>{audio.fileName}</strong>
            <span>{audio.exists ? "Tersedia" : "Belum ditemukan"}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

interface AlarmSectionProps {
  title: string;
  description: string;
  settings: AlarmSetting[];
  onUpdate: (setting: AlarmSetting, patch: Partial<Pick<AlarmSetting, "enabled" | "alarmMode" | "rakaat" | "fixedTime" | "offsetMinutes" | "showOnDashboard">>) => Promise<void>;
  onTest: (prayerKey: string) => Promise<void>;
}

function AlarmSettingsSection({ title, description, settings, onUpdate, onTest }: AlarmSectionProps) {
  return (
    <section className="panel alarm-section">
      <div className="section-title">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div className="alarm-table" role="table" aria-label={title}>
        <div className="alarm-table-head" role="row">
          <span>Aktif</span>
          <span>Alarm</span>
          <span>Mode</span>
          <span>Dashboard</span>
          <span>Rakaat</span>
          <span>Waktu</span>
          <span>Aksi</span>
        </div>
        {settings.map((setting) => (
          <div className="alarm-row extended" role="row" key={setting.id}>
            <label className="switch-control alarm-active" aria-label={`Aktifkan ${setting.displayName}`}>
              <input type="checkbox" checked={setting.enabled} onChange={(event) => void onUpdate(setting, { enabled: event.target.checked })} />
              <span aria-hidden="true" />
            </label>
            <div className="alarm-name-cell">
              <strong>{setting.displayName}</strong>
              <small>{describeReminder(setting)} - {setting.audioKey}</small>
            </div>
            <select value={setting.alarmMode} onChange={(event) => void onUpdate(setting, { alarmMode: event.target.value as AlarmMode })}>
              <option value="normal">Normal</option>
              <option value="tegas">Tegas</option>
              <option value="paksa">PAKSA (opt-in)</option>
            </select>
            {setting.category === "sunnah" ? (
              <label className="switch-control compact dashboard-toggle">
                <input type="checkbox" checked={setting.showOnDashboard} onChange={(event) => void onUpdate(setting, { showOnDashboard: event.target.checked })} />
                <span aria-hidden="true" />
                <em>Dashboard</em>
              </label>
            ) : <span className="muted compact-text">Default</span>}
            <RakaatControl setting={setting} onUpdate={onUpdate} />
            <TimeControl setting={setting} onUpdate={onUpdate} />
            <button className="secondary compact-action" onClick={() => void onTest(setting.prayerKey)}>Tes</button>
          </div>
        ))}
      </div>
    </section>
  );
}
function RakaatControl({ setting, onUpdate }: Pick<AlarmSectionProps, "onUpdate"> & { setting: AlarmSetting }) {
  const options = getRakaatOptions(setting);
  if (options.length === 0) return <span className="muted">{setting.rakaat} rakaat</span>;
  return (
    <select value={setting.rakaat} onChange={(event) => void onUpdate(setting, { rakaat: Number(event.target.value) })}>
      {options.map((option) => <option value={option} key={option}>{option} rakaat</option>)}
    </select>
  );
}

function TimeControl({ setting, onUpdate }: Pick<AlarmSectionProps, "onUpdate"> & { setting: AlarmSetting }) {
  if (isRawatibSetting(setting.prayerKey)) {
    return <span className="muted">Ikut popup fardhu</span>;
  }
  if (setting.reminderType === "fixed_time") {
    return <input className="time-input" type="time" value={setting.fixedTime ?? "08:00"} onChange={(event) => void onUpdate(setting, { fixedTime: event.target.value })} />;
  }
  if (setting.reminderType === "relative_before") {
    const positiveMinutes = Math.abs(setting.offsetMinutes ?? 60);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
        <input
          className="time-input"
          style={{ width: "64px" }}
          type="number"
          min={5}
          max={180}
          value={positiveMinutes}
          onChange={(event) => {
            const val = Math.abs(Number(event.target.value));
            void onUpdate(setting, { offsetMinutes: -val });
          }}
        />
        <small className="muted" style={{ fontSize: "11px", whiteSpace: "nowrap" }}>menit sebelum {formatPrayerName(setting.relativeTo)}</small>
      </div>
    );
  }
  if (setting.reminderType === "relative_after") {
    const positiveMinutes = Math.abs(setting.offsetMinutes ?? 0);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
        <input
          className="time-input"
          style={{ width: "64px" }}
          type="number"
          min={0}
          max={180}
          value={positiveMinutes}
          onChange={(event) => {
            const val = Math.abs(Number(event.target.value));
            void onUpdate(setting, { offsetMinutes: val });
          }}
        />
        <small className="muted" style={{ fontSize: "11px", whiteSpace: "nowrap" }}>menit setelah {formatPrayerName(setting.relativeTo)}</small>
      </div>
    );
  }
  return <span className="muted">Sesuai jadwal</span>;
}

function AlarmLogs({ logs, onClear, clearing }: { logs: AlarmLog[]; onClear: () => Promise<void>; clearing: boolean }) {
  return (
    <section className="panel">
      <div className="section-title">
        <div>
          <h3>Riwayat alarm</h3>
          <p>50 kejadian terakhir</p>
        </div>
        <button className="secondary" disabled={logs.length === 0 || clearing} onClick={() => void onClear()}>Bersihkan riwayat</button>
      </div>
      {logs.length === 0 ? <p className="muted">Belum ada riwayat alarm.</p> : (
        <div className="log-list">
          {logs.map((log) => (
            <div className="log-row" key={log.id}>
              <span>{log.displayName}</span>
              <strong>{formatLogAction(log.action)}</strong>
              <small>{new Date(log.createdAt).toLocaleString("id-ID")}</small>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function formatLogAction(action: string): string {
  if (action === "triggered") return "Alarm berbunyi";
  if (action === "start_prayer") return "Mulai ibadah";
  if (action === "stop") return "Dihentikan";
  if (action === "snooze") return "Diingatkan nanti";
  if (action === "missed") return "Terlewat";
  if (action === "emergency_exit") return "Keluar darurat";
  return "Tercatat";
}

function getRakaatOptions(setting: AlarmSetting): number[] {
  if (setting.prayerKey === "dhuha") return [2, 4, 6, 8, 12];
  if (setting.prayerKey === "tahajud") return [2, 4, 6, 8, 10];
  if (setting.prayerKey === "hajat") return [2, 4, 6, 8, 10, 12];
  return [];
}

function describeReminder(setting: AlarmSetting): string {
  if (isRawatibSetting(setting.prayerKey)) return setting.rakaat + " rakaat - muncul bersama " + formatPrayerName(setting.relativeTo);
  if (setting.reminderType === "fixed_time") return setting.rakaat + " rakaat - " + (setting.fixedTime ?? "--:--");
  if (setting.reminderType === "relative_before") return setting.rakaat + " rakaat - " + Math.abs(setting.offsetMinutes ?? 0) + " menit sebelum " + setting.relativeTo;
  if (setting.reminderType === "relative_after") return setting.rakaat + " rakaat - " + (setting.offsetMinutes ?? 0) + " menit setelah " + setting.relativeTo;
  return setting.rakaat + " rakaat - waktu sholat";
}

function isRawatibSetting(prayerKey: string): boolean {
  return prayerKey.startsWith("rawatib_");
}

function formatPrayerName(value: string | null): string {
  if (value === "subuh") return "Subuh";
  if (value === "dzuhur") return "Dzuhur";
  return value ?? "sholat wajib";
}

