import React, { useEffect, useState } from 'react';
import { Download, Trash2, X } from 'lucide-react';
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
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [draft, setDraft] = useState<CaregiverSettings>(settings);
  const [statusMsg, setStatusMsg] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setDraft(settings);
    void storageService.getAllSessions().then(setSessions);
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await storageService.saveSettings(draft);
    onSettingsUpdated(updated);
    setStatusMsg('Settings saved locally.');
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

  const handleExportJSON = async () => {
    const data = await storageService.exportJSON();
    triggerDownload(data, 'missing-item-data.json', 'application/json');
  };

  const handleExportCSV = async () => {
    const csv = await storageService.exportCSV();
    triggerDownload(csv, 'missing-item-sessions.csv', 'text/csv');
  };

  const handleDeleteAll = async () => {
    await storageService.deleteAllData();
    setSessions([]);
    setStatusMsg('All local research data deleted.');
  };

  return (
    <div className="tmi-modal-backdrop" role="dialog" aria-modal="true" aria-label="Caregiver and Clinician Portal">
      <div className="tmi-modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem' }}>Caregiver &amp; Research Panel</h2>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Research prototype. Not a medical device. Not for diagnosis or treatment.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close caregiver panel"
            style={{ background: 'transparent', border: 'none', color: 'var(--text-main)' }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Settings Form */}
        <form
          onSubmit={handleSave}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '0.85rem',
            padding: '1rem',
            borderRadius: '14px',
            border: '2px solid var(--border-subtle)',
            background: 'var(--bg-surface-elevated)',
            marginBottom: '1rem',
          }}
        >
          <label style={{ fontSize: '0.88rem', fontWeight: 700 }}>
            Participant Nickname
            <input
              type="text"
              value={draft.nickname}
              maxLength={24}
              onChange={(e) => setDraft({ ...draft, nickname: e.target.value })}
              style={{ width: '100%', marginTop: '0.3rem', padding: '0.5rem', borderRadius: '8px', border: '1.5px solid var(--border-strong)' }}
            />
          </label>

          <label style={{ fontSize: '0.88rem', fontWeight: 700 }}>
            Mysteries Per Session
            <select
              value={draft.sessionLength}
              onChange={(e) => setDraft({ ...draft, sessionLength: Number(e.target.value) })}
              style={{ width: '100%', marginTop: '0.3rem', padding: '0.5rem', borderRadius: '8px', border: '1.5px solid var(--border-strong)' }}
            >
              <option value={5}>5 Mysteries</option>
              <option value={6}>6 Mysteries</option>
            </select>
          </label>

          <label style={{ fontSize: '0.88rem', fontWeight: 700 }}>
            Language
            <select
              value={draft.locale}
              onChange={(e) => setDraft({ ...draft, locale: e.target.value as 'en' | 'hi' })}
              style={{ width: '100%', marginTop: '0.3rem', padding: '0.5rem', borderRadius: '8px', border: '1.5px solid var(--border-strong)' }}
            >
              <option value="en">English (India)</option>
              <option value="hi">English / Hindi Names</option>
            </select>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={draft.forgetfulNpc}
              onChange={(e) => setDraft({ ...draft, forgetfulNpc: e.target.checked })}
            />
            <span>Enable "Often mixed up" NPC</span>
          </label>

          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.84rem', color: '#15803D', fontWeight: 700 }}>{statusMsg}</span>
            <Button type="submit" variant="primary" style={{ minHeight: '42px', padding: '0.4rem 1rem' }}>
              Save Settings
            </Button>
          </div>
        </form>

        {/* Session History Table */}
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>
          Session History ({sessions.length})
        </h3>
        <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
          {sessions.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>No completed sessions recorded yet.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                  <th style={{ padding: '0.4rem' }}>Date</th>
                  <th style={{ padding: '0.4rem' }}>CT~</th>
                  <th style={{ padding: '0.4rem' }}>Source (S)</th>
                  <th style={{ padding: '0.4rem' }}>Recog (C)</th>
                  <th style={{ padding: '0.4rem' }}>Intrusions</th>
                  <th style={{ padding: '0.4rem' }}>δ → δ next</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.session_id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '0.4rem' }}>{new Date(s.timestamp).toLocaleDateString()}</td>
                    <td style={{ padding: '0.4rem', fontWeight: 700 }}>{s.smoothed_CT_k.toFixed(2)}</td>
                    <td style={{ padding: '0.4rem' }}>{Math.round(s.mean_source_accuracy_S * 100)}%</td>
                    <td style={{ padding: '0.4rem' }}>{Math.round(s.mean_recognition_accuracy_C * 100)}%</td>
                    <td style={{ padding: '0.4rem' }}>{Math.round(s.mean_intrusion_rate * 100)}%</td>
                    <td style={{ padding: '0.4rem' }}>
                      {s.delta_k.toFixed(2)} → {s.delta_next.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Export & Privacy Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Button variant="outline" icon={<Download size={16} />} onClick={handleExportJSON} style={{ minHeight: '42px', fontSize: '0.86rem' }}>
              Export JSON
            </Button>
            <Button variant="outline" icon={<Download size={16} />} onClick={handleExportCSV} style={{ minHeight: '42px', fontSize: '0.86rem' }}>
              Export CSV
            </Button>
          </div>
          <Button variant="outline" icon={<Trash2 size={16} />} onClick={handleDeleteAll} style={{ minHeight: '42px', fontSize: '0.86rem', color: '#DC2626' }}>
            Delete All Local Data
          </Button>
        </div>
      </div>
    </div>
  );
};
