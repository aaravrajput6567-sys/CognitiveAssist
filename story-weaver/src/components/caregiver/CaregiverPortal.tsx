import React, { useEffect, useState } from 'react';
import { Download, Trash2, X, Check } from 'lucide-react';
import { DIFFICULTY_CONFIG } from '../../config/difficultyConfig.ts';
import { getAvailableLocales } from '../../config/skeletons/index.ts';
import { storageService } from '../../services/storageService.ts';
import type { CaregiverSettings, SessionSummary } from '../../types/session.ts';
import { Button } from '../common/Button.tsx';

interface CaregiverPortalProps {
  isOpen: boolean;
  settings: CaregiverSettings;
  onClose: () => void;
  onSettingsUpdated: (updated: CaregiverSettings) => void;
}

export const CaregiverPortal: React.FC<CaregiverPortalProps> = ({
  isOpen,
  settings,
  onClose,
  onSettingsUpdated,
}) => {
  const [form, setForm] = useState<CaregiverSettings>(settings);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(settings);
    if (isOpen) {
      void storageService.getAllSessions().then(setSessions);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSave = async () => {
    const updated = await storageService.saveSettings(form);
    onSettingsUpdated(updated);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = async () => {
    const data = await storageService.exportAllAsJson();
    triggerDownload(data, `story_weaver_${Date.now()}.json`, 'application/json');
  };

  const handleExportCsv = async () => {
    const csv = await storageService.exportSessionsAsCsv();
    triggerDownload(csv, `story_weaver_sessions_${Date.now()}.csv`, 'text/csv');
  };

  const handleDeleteAll = async () => {
    if (window.confirm('Delete all locally stored Story Weaver sessions and event logs on this device?')) {
      await storageService.deleteAllData();
      setSessions([]);
    }
  };

  const inputStyle: React.CSSProperties = {
    minHeight: '46px',
    padding: '0.5rem 0.8rem',
    borderRadius: '10px',
    border: '2px solid var(--border-strong)',
    background: 'var(--bg-surface)',
    color: 'var(--text-main)',
  };

  return (
    <div className="sw-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sw-cg-title">
      <div className="sw-modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h2 id="sw-cg-title" style={{ fontSize: '1.45rem' }}>Caregiver &amp; Research Panel</h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem', color: 'var(--text-dim)' }}>
              On-device history &amp; configuration • Generation-effect logs stay offline
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            style={{
              minWidth: '44px',
              minHeight: '44px',
              borderRadius: '10px',
              border: '2px solid var(--border-strong)',
              background: 'var(--bg-surface-elevated)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.9rem', fontWeight: 700 }}>
            Local Nickname
            <input
              type="text"
              value={form.nickname}
              onChange={(e) => setForm({ ...form, nickname: e.target.value })}
              style={inputStyle}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.9rem', fontWeight: 700 }}>
            Text Size (24px–40px)
            <select
              value={form.fontScale}
              onChange={(e) => setForm({ ...form, fontScale: e.target.value as CaregiverSettings['fontScale'] })}
              style={inputStyle}
            >
              <option value="standard">Comfortable (24px)</option>
              <option value="large">Large (30px)</option>
              <option value="xl">Extra Large (40px)</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.9rem', fontWeight: 700 }}>
            Locale / Story Pack
            <select
              value={form.locale}
              onChange={(e) => setForm({ ...form, locale: e.target.value })}
              style={inputStyle}
            >
              {getAvailableLocales().map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.9rem', fontWeight: 700 }}>
            Stories per Session ({DIFFICULTY_CONFIG.MIN_SESSION_LENGTH}–{DIFFICULTY_CONFIG.MAX_SESSION_LENGTH})
            <input
              type="number"
              min={DIFFICULTY_CONFIG.MIN_SESSION_LENGTH}
              max={DIFFICULTY_CONFIG.MAX_SESSION_LENGTH}
              value={form.sessionLength}
              onChange={(e) =>
                setForm({
                  ...form,
                  sessionLength: Math.min(
                    DIFFICULTY_CONFIG.MAX_SESSION_LENGTH,
                    Math.max(DIFFICULTY_CONFIG.MIN_SESSION_LENGTH, Number(e.target.value) || DIFFICULTY_CONFIG.DEFAULT_SESSION_LENGTH)
                  ),
                })
              }
              style={inputStyle}
            />
          </label>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.92rem', fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={form.llmMode}
              onChange={(e) => setForm({ ...form, llmMode: e.target.checked })}
              style={{ width: '20px', height: '20px' }}
            />
            <span>Optional LLM Story Realisation Proxy (default OFF; falls back to templates)</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.92rem', fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={form.sourceQuestions}
              onChange={(e) => setForm({ ...form, sourceQuestions: e.target.checked })}
              style={{ width: '20px', height: '20px' }}
            />
            <span>Ask detail-origin question ("Who chose this detail?" — default OFF)</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.92rem', fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={form.nextSessionRecall}
              onChange={(e) => setForm({ ...form, nextSessionRecall: e.target.checked })}
              style={{ width: '20px', height: '20px' }}
            />
            <span>Next-session recall opener (2–3 skippable checks from last visit — default OFF)</span>
          </label>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1.4rem' }}>
          <Button variant="primary" onClick={() => void handleSave()}>
            <Check size={18} />
            <span>{savedNotice ? 'Saved!' : 'Save Settings'}</span>
          </Button>
          <Button variant="outline" icon={<Download size={18} />} onClick={() => void handleExportCsv()}>
            Export CSV
          </Button>
          <Button variant="outline" icon={<Download size={18} />} onClick={() => void handleExportJson()}>
            Export JSON
          </Button>
          <Button variant="outline" icon={<Trash2 size={18} />} onClick={() => void handleDeleteAll()}>
            Delete All Data
          </Button>
        </div>

        <h3 style={{ fontSize: '1.15rem', marginBottom: '0.6rem' }}>Session History ({sessions.length})</h3>
        {sessions.length === 0 ? (
          <p style={{ color: 'var(--text-dim)', fontSize: '0.92rem' }}>
            No completed sessions recorded on this device yet.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                  <th style={{ padding: '0.45rem' }}>Date</th>
                  <th style={{ padding: '0.45rem' }}>CT_k</th>
                  <th style={{ padding: '0.45rem' }}>CT~_k</th>
                  <th style={{ padding: '0.45rem' }}>Self / Story</th>
                  <th style={{ padding: '0.45rem' }}>Intrusions</th>
                  <th style={{ padding: '0.45rem' }}>delta → next</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.session_id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '0.45rem' }}>{new Date(s.timestamp).toLocaleDateString()}</td>
                    <td style={{ padding: '0.45rem', fontWeight: 700 }}>{s.CT_k.toFixed(2)}</td>
                    <td style={{ padding: '0.45rem' }}>{s.smoothed_CT_k.toFixed(2)}</td>
                    <td style={{ padding: '0.45rem' }}>
                      {s.patient_origin_accuracy !== null ? `${Math.round(s.patient_origin_accuracy * 100)}%` : '—'}
                      {' / '}
                      {s.storyteller_origin_accuracy !== null ? `${Math.round(s.storyteller_origin_accuracy * 100)}%` : '—'}
                    </td>
                    <td style={{ padding: '0.45rem' }}>{Math.round(s.mean_intrusion_rate * 100)}%</td>
                    <td style={{ padding: '0.45rem' }}>{s.delta_k.toFixed(2)} → {s.delta_next.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
