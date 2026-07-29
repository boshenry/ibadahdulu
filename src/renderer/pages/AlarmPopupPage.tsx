import { useEffect, useMemo, useRef, useState } from "react";
import type { ActiveAlarmEvent, AlarmAction, RawatibReminder } from "../../shared/types";
import { getPrayerPackageSummary } from "../../shared/rawatibReminder";

type AlarmPhase = "alarm" | "quiet" | "done";

interface PackageStep {
  label: string;
  meta: string;
  note: string;
}

const completionMessage = "Semoga Allah menerima ibadahmu. Lanjutkan kerja dengan hati yang lebih tenang.";

export function AlarmPopupPage({ alarmLogId }: { alarmLogId: string }) {
  const [event, setEvent] = useState<ActiveAlarmEvent | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [phase, setPhase] = useState<AlarmPhase>("alarm");
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [emergencyReason, setEmergencyReason] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    window.ibadahDulu.alarm.getActiveEvent(alarmLogId)
      .then((activeEvent) => {
        setEvent(activeEvent);
        if (!activeEvent) setMessage("Data alarm tidak ditemukan. Alarm mungkin sudah ditutup.");
      })
      .catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Alarm gagal dimuat."));
  }, [alarmLogId]);

  useEffect(() => {
    if (!event?.audio.url || !audioRef.current || phase !== "alarm") return;
    audioRef.current.play().catch(() => setMessage("Audio belum bisa diputar otomatis. File tersedia, tetapi pemutaran ditolak oleh sistem."));
  }, [event, phase]);

  useEffect(() => {
    if (phase !== "quiet" || remainingSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setPhase("done");
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, remainingSeconds]);

  const isPaksa = event?.setting.alarmMode === "paksa";
  const isTegas = event?.setting.alarmMode === "tegas";
  const canSnooze = Boolean(event && !isPaksa && event.snoozeCount < event.setting.snoozeLimit);
  const emergencyValid = emergencyReason.trim().length >= 10;
  const quietMinutes = useMemo(() => event?.setting.quietDurationMinutes ?? 10, [event]);
  const prayerPackage = useMemo(
    () => event ? getPrayerPackageSummary(event.setting.displayName, event.setting.rakaat, event.rawatibReminders) : null,
    [event]
  );
  const packageSteps = useMemo(() => event ? getPackageSteps(event) : [], [event]);
  const rawatibPrompt = useMemo(() => event ? getRawatibPrompt(event.rawatibReminders) : null, [event]);
  const alarmPrompt = event ? getFardhuPrompt(event.setting.prayerKey, event.setting.displayName) : "";

  useEffect(() => {
    if (!event || isPaksa) return;

    let frame = 0;
    const fitWindow = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const target = document.querySelector(".alarm-card, .quiet-screen");
        if (!target) return;

        void window.ibadahDulu.app.fitCurrentWindow({
          width: Math.max(700, Math.ceil(target.scrollWidth + 24)),
          height: Math.max(560, Math.ceil(target.scrollHeight + 24))
        });
      });
    };

    fitWindow();
    const target = document.querySelector(".alarm-card, .quiet-screen");
    if (!target || typeof ResizeObserver === "undefined") {
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new ResizeObserver(fitWindow);
    observer.observe(target);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [event, isPaksa, message, phase]);

  function stopAudio() {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
  }

  async function acknowledge(action: AlarmAction, reason?: string | null) {
    if (!event) return;
    stopAudio();
    await window.ibadahDulu.alarm.acknowledge(event.alarmLogId, action, reason);
  }

  async function startPrayer() {
    if (!event) return;
    try {
      stopAudio();
      await window.ibadahDulu.alarm.acknowledge(event.alarmLogId, "start_prayer");
      setRemainingSeconds(Math.max(1, event.setting.quietDurationMinutes * 60));
      setPhase("quiet");
      setMessage(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Gagal masuk Quiet Mode.");
    }
  }

  async function emergencyExit() {
    if (!event || !emergencyValid) return;
    try {
      await acknowledge("emergency_exit", emergencyReason.trim());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Emergency exit gagal dicatat.");
    }
  }

  if (!event) {
    return (
      <main className="alarm-popup">
        <section className="alarm-card">
          <h1>Ibadah Dulu</h1>
          <p>{message ?? "Memuat alarm..."}</p>
        </section>
      </main>
    );
  }

  if (phase === "quiet" || phase === "done") {
    return (
      <main className={`alarm-popup quiet ${isPaksa ? "paksa" : ""}`}>
        <section className="quiet-screen">
          <p className="eyebrow">Quiet Mode</p>
          <h1>{phase === "done" ? "Ibadah selesai" : "Wudhu atau mandi dulu. Waktunya menghadap Allah."}</h1>
          {phase === "quiet" ? <div className="quiet-countdown">{formatCountdown(remainingSeconds)}</div> : null}
          <p>{phase === "done" ? completionMessage : `Durasi ibadah ${quietMinutes} menit. Audio sudah berhenti.`}</p>
          {phase === "done" ? <button className="primary" onClick={() => void acknowledge("stop")}>Tutup</button> : null}
        </section>
      </main>
    );
  }

  return (
    <main className={`alarm-popup ${isTegas ? "tegas" : ""} ${isPaksa ? "paksa" : ""}`}>
      {event.audio.url ? <audio ref={audioRef} src={event.audio.url} loop={isTegas || isPaksa} /> : null}
      <section className="alarm-card compact">
        <div className="alarm-topline">
          <p className="eyebrow">Ibadah Dulu</p>
          <span>{formatMode(event.setting.alarmMode)}</span>
        </div>

        <div className="alarm-hero">
          <div>
            <h1>{event.setting.displayName} dulu.</h1>
            <p>{alarmPrompt}</p>
          </div>
          <div className="alarm-time">{formatTime(event.scheduledFor)}</div>
        </div>

        <div className="alarm-summary-strip">
          <strong>{prayerPackage?.totalRakaat ?? event.setting.rakaat} rakaat total</strong>
          <span>{prayerPackage?.breakdown ?? `${event.setting.displayName} ${event.setting.rakaat} rakaat`}</span>
        </div>

        <div className="alarm-package-timeline" aria-label="Urutan ibadah">
          {packageSteps.map((step, index) => (
            <div className="alarm-package-step" key={step.label}>
              <span>{index + 1}</span>
              <div>
                <strong>{step.label}</strong>
                <p>{step.meta} - {step.note}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="alarm-nudge">
          <strong>{event.rawatibReminders.length > 0 ? "Jangan langsung balik." : "Sholat dulu."}</strong>
          <p>{rawatibPrompt ?? event.content.kenapaDikerjakan}</p>
        </div>

        {!event.audio.exists ? <div className="notice">File audio {event.audio.fileName} belum ditemukan. Alarm tetap dicatat.</div> : null}
        {isPaksa ? <div className="notice force">Mode PAKSA aktif. Overlay ini aman, tidak mengunci Windows, dan tetap menyediakan emergency exit.</div> : null}
        {message ? <div className="notice">{message}</div> : null}

        <div className={isPaksa ? "alarm-actions paksa-actions" : "alarm-actions"}>
          <button className="primary" onClick={() => void startPrayer()}>Saya akan sholat sekarang</button>
          {!isPaksa ? <button className="secondary" disabled={!canSnooze} onClick={() => void acknowledge("snooze")}>Snooze 5 menit</button> : null}
          {!isPaksa ? <button onClick={() => void acknowledge("stop")}>Stop</button> : null}
        </div>

        {isPaksa ? (
          <div className="emergency-box">
            <label>
              Alasan darurat
              <textarea value={emergencyReason} onChange={(inputEvent) => setEmergencyReason(inputEvent.target.value)} maxLength={300} placeholder="Contoh: sedang presentasi live dengan klien dan akan sholat setelah selesai." />
            </label>
            <button disabled={!emergencyValid} onClick={() => void emergencyExit()}>Emergency exit</button>
          </div>
        ) : null}
      </section>
    </main>
  );
}

function getPackageSteps(event: ActiveAlarmEvent): PackageStep[] {
  const beforeSteps: PackageStep[] = event.rawatibReminders
    .filter((reminder) => reminder.timing === "before")
    .map((reminder) => ({
      label: reminder.displayName,
      meta: `${reminder.rakaat} rakaat`,
      note: "sebelum fardhu"
    }));

  const fardhuStep: PackageStep = {
    label: `Fardhu ${event.setting.displayName}`,
    meta: `${event.setting.rakaat} rakaat`,
    note: getFardhuStepNote(event.setting.prayerKey)
  };

  const afterSteps: PackageStep[] = event.rawatibReminders
    .filter((reminder) => reminder.timing === "after")
    .map((reminder) => ({
      label: reminder.displayName,
      meta: `${reminder.rakaat} rakaat`,
      note: "setelah fardhu"
    }));

  return [...beforeSteps, fardhuStep, ...afterSteps];
}

function getFardhuPrompt(prayerKey: string, displayName: string): string {
  if (prayerKey === "subuh") return "Bangun. Jangan kalah sebelum hari dimulai.";
  if (prayerKey === "dzuhur") return "Berhenti sebentar. Jangan biarkan dunia merasa lebih besar.";
  if (prayerKey === "ashar") return "Sore jangan habis diam-diam. Ashar dulu.";
  if (prayerKey === "maghrib") return "Maghrib pendek. Jangan lambat sadar.";
  if (prayerKey === "isya") return "Tutup hari dengan taat, bukan alasan.";
  return `${displayName} dulu. Jangan beri dunia semua waktumu.`;
}

function getFardhuStepNote(prayerKey: string): string {
  if (prayerKey === "maghrib") return "waktunya pendek";
  if (prayerKey === "subuh") return "awal hari";
  if (prayerKey === "isya") return "penutup hari";
  return "jangan ditunda";
}

function getRawatibPrompt(reminders: RawatibReminder[]): string | null {
  if (reminders.length === 0) return null;
  const before = reminders.filter((reminder) => reminder.timing === "before").map((reminder) => reminder.displayName);
  const after = reminders.filter((reminder) => reminder.timing === "after").map((reminder) => reminder.displayName);
  if (before.length > 0 && after.length > 0) {
    return `Awali dengan ${before.join(" dan ")}. Setelah fardhu, lanjut ${after.join(" dan ")}. Jangan langsung lari dari sajadah.`;
  }
  if (before.length > 0) return `Awali dengan ${before.join(" dan ")}. Masuk sholat wajib dengan hati yang tidak berantakan.`;
  return `Setelah fardhu, tutup dengan ${after.join(" dan ")}. Jangan langsung hilang setelah Allah memanggilmu.`;
}

function formatMode(mode: string): string {
  if (mode === "paksa") return "PAKSA";
  if (mode === "tegas") return "Tegas";
  return "Normal";
}

function formatCountdown(seconds: number): string {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}
