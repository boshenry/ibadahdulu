import { useEffect, useState } from 'react';
import { applyPrayerGuide, ibadahGuideContent, type IbadahContent, type IbadahGuideContent } from '../../shared/ibadahContent';
import type { AppSettings } from '../../shared/types';

type GuideDraft = Pick<IbadahContent, 'caraSingkat' | 'kenapaDikerjakan' | 'catatan'>;
type EditTarget = { guide: IbadahGuideContent; content: IbadahContent };

const rawatibKeys = [
  'rawatib_qobliyah_subuh',
  'rawatib_qobliyah_dzuhur',
  'rawatib_badiyah_dzuhur',
  'rawatib_badiyah_maghrib',
  'rawatib_badiyah_isya'
];

const fallbackSettings: AppSettings = {
  minimizeToTray: true,
  launchOnStartup: false,
  prayerNotes: {},
  prayerGuides: {}
};

export function GuidePage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [editing, setEditing] = useState<EditTarget | null>(null);
  const [draft, setDraft] = useState<GuideDraft>({ caraSingkat: '', kenapaDikerjakan: '', catatan: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    window.ibadahDulu.settings.get()
      .then(setSettings)
      .catch(() => setSettings(fallbackSettings));
  }, []);

  function openEditor(guide: IbadahGuideContent, content: IbadahContent) {
    setEditing({ guide, content });
    setDraft({
      caraSingkat: content.caraSingkat,
      kenapaDikerjakan: content.kenapaDikerjakan,
      catatan: content.catatan ?? ''
    });
    setMessage(null);
  }

  async function saveGuide() {
    if (!editing) return;
    setSaving(true);
    setMessage(null);
    try {
      const currentSettings = settings ?? fallbackSettings;
      const prayerGuides = { ...currentSettings.prayerGuides };
      const prayerNotes = { ...currentSettings.prayerNotes };
      const keys = getOverrideKeys(editing.guide.key);
      for (const key of keys) {
        prayerGuides[key] = {
          caraSingkat: draft.caraSingkat,
          kenapaDikerjakan: draft.kenapaDikerjakan,
          catatan: draft.catatan ?? ''
        };
        prayerNotes[key] = draft.catatan ?? '';
      }
      const updated = await window.ibadahDulu.settings.update({
        ...currentSettings,
        prayerGuides,
        prayerNotes
      });
      setSettings(updated);
      setEditing(null);
      setMessage('Panduan disimpan.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Panduan gagal disimpan.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className='page-stack'>
      <header className='page-header'>
        <div>
          <p className='eyebrow'>Panduan Ibadah</p>
          <h2>Panduan ringkas</h2>
        </div>
      </header>
      <div className='notice calm'>Panduan ini ringkas untuk pengingat harian. Untuk pembahasan fiqih yang lebih lengkap, cari referensi atau sumber yang lebih kamu percaya.</div>
      {message ? <div className='notice calm'>{message}</div> : null}
      <section className='guide-grid'>
        {ibadahGuideContent.map((guide) => {
          const content = getAppliedGuide(guide, settings);
          return (
            <article className='panel guide-item' key={guide.key}>
              <div className='guide-item-head'>
                <h3>{guide.title}</h3>
                <button className='guide-edit-button' type='button' onClick={() => openEditor(guide, content)}>Edit</button>
              </div>
              <dl>
                <dt>Jumlah rakaat</dt>
                <dd>{guide.jumlahRakaat}</dd>
                <dt>Cara singkat</dt>
                <dd>{content.caraSingkat}</dd>
                <dt>Kenapa dikerjakan</dt>
                <dd>{content.kenapaDikerjakan}</dd>
                <dt>Catatan</dt>
                <dd>{content.catatan ?? '-'}</dd>
              </dl>
            </article>
          );
        })}
      </section>

      {editing ? (
        <div className='modal-backdrop' role='presentation'>
          <section className='guide-edit-modal' role='dialog' aria-modal='true' aria-labelledby='guide-edit-title'>
            <div className='guide-edit-head'>
              <div>
                <p className='eyebrow'>Edit panduan</p>
                <h3 id='guide-edit-title'>{editing.guide.title}</h3>
              </div>
              <button className='icon-button' type='button' onClick={() => setEditing(null)} aria-label='Tutup'>X</button>
            </div>
            <div className='guide-edit-form'>
              <label>
                <span>Cara singkat</span>
                <textarea value={draft.caraSingkat} maxLength={1600} onChange={(event) => setDraft((current) => ({ ...current, caraSingkat: event.target.value }))} />
              </label>
              <label>
                <span>Kenapa dikerjakan</span>
                <textarea value={draft.kenapaDikerjakan} maxLength={1600} onChange={(event) => setDraft((current) => ({ ...current, kenapaDikerjakan: event.target.value }))} />
              </label>
              <label>
                <span>Catatan</span>
                <textarea value={draft.catatan ?? ''} maxLength={1600} onChange={(event) => setDraft((current) => ({ ...current, catatan: event.target.value }))} />
              </label>
            </div>
            <div className='modal-actions'>
              <button className='secondary' type='button' onClick={() => setEditing(null)} disabled={saving}>Batal</button>
              <button className='primary' type='button' onClick={saveGuide} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan panduan'}</button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function getAppliedGuide(guide: IbadahGuideContent, settings: AppSettings | null): IbadahContent {
  if (!settings) return guide;
  return applyPrayerGuide(guide, guide.key, settings.prayerGuides, settings.prayerNotes);
}

function getOverrideKeys(key: string): string[] {
  return key.startsWith('rawatib_') ? rawatibKeys : [key];
}
