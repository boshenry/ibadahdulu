import { useEffect, useState } from 'react';
import type { AppSettings } from '../../shared/types';
import { LocationPage } from './LocationPage';

type LoadState = 'idle' | 'loading' | 'saving' | 'error';

const fallbackSettings: AppSettings = {
  minimizeToTray: true,
  launchOnStartup: false,
  prayerNotes: {},
  prayerGuides: {}
};

export function SettingsPage({ onLocationSaved }: { onLocationSaved: () => Promise<void> }) {
  const [settings, setSettings] = useState<AppSettings>(fallbackSettings);
  const [state, setState] = useState<LoadState>('loading');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    window.ibadahDulu.settings.get()
      .then((result) => {
        setSettings(result);
        setState('idle');
      })
      .catch((error: unknown) => {
        setState('error');
        setMessage(error instanceof Error ? error.message : 'Pengaturan gagal dimuat.');
      });
  }, []);

  async function saveSettings() {
    setState('saving');
    setMessage(null);
    try {
      const updated = await window.ibadahDulu.settings.update(settings);
      setSettings(updated);
      setState('idle');
      setMessage('Settings disimpan.');
    } catch (error) {
      setState('error');
      setMessage(error instanceof Error ? error.message : 'Settings gagal disimpan.');
    }
  }

  return (
    <div className='page-stack'>
      <header className='page-header'>
        <div>
          <p className='eyebrow'>Setup</p>
          <h2>Lokasi & pengaturan aplikasi</h2>
        </div>
        <button className='primary' onClick={saveSettings} disabled={state === 'loading' || state === 'saving'}>Simpan settings</button>
      </header>

      {message ? <div className={state === 'error' ? 'notice' : 'notice calm'}>{message}</div> : null}

      <section className='panel setup-card'>
        <div>
          <p className='eyebrow'>Langkah awal</p>
          <h3>Set lokasi dulu, lalu aplikasi mengambil jadwal hari ini.</h3>
        </div>
        <ol className='setup-steps'>
          <li>Pilih provinsi.</li>
          <li>Pilih kabupaten/kota.</li>
          <li>Simpan lokasi dan jadwal langsung direfresh.</li>
        </ol>
      </section>

      <section className='settings-section location-first'>
        <LocationPage onSaved={onLocationSaved} />
      </section>

      <section className='panel form-panel'>
        <div className='section-title'>
          <div>
            <h3>System tray</h3>
            <p className='muted'>Tray mengatur minimize/close. Startup mengatur aplikasi otomatis jalan saat Windows login.</p>
          </div>
        </div>
        <label className='inline-control'>
          <input
            type='checkbox'
            checked={settings.minimizeToTray}
            onChange={(event) => setSettings((current) => ({ ...current, minimizeToTray: event.target.checked }))}
          />
          <span>Enable load di system tray</span>
        </label>
        <label className='inline-control'>
          <input
            type='checkbox'
            checked={settings.launchOnStartup}
            onChange={(event) => setSettings((current) => ({ ...current, launchOnStartup: event.target.checked }))}
          />
          <span>Jalankan otomatis saat startup Windows</span>
        </label>
      </section>
    </div>
  );
}
