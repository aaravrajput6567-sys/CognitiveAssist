import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { Button } from '../common/Button.tsx';

interface CaregiverPINModalProps {
  isOpen: boolean;
  correctPin: string;
  onClose: () => void;
  onAuthenticated: () => void;
}

export const CaregiverPINModal: React.FC<CaregiverPINModalProps> = ({
  isOpen,
  correctPin,
  onClose,
  onAuthenticated,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === correctPin) {
      setPinInput('');
      setFeedback(null);
      onClose();
      onAuthenticated();
    } else {
      setFeedback('PIN did not match. Default research PIN is 1234.');
    }
  };

  return (
    <div className="sw-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sw-pin-title">
      <div className="sw-modal-card" style={{ maxWidth: '420px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Lock size={22} />
            <h2 id="sw-pin-title" style={{ fontSize: '1.35rem' }}>Caregiver &amp; Clinician Access</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close PIN dialog"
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <label htmlFor="sw-pin-input" style={{ fontWeight: 700, fontSize: '0.96rem' }}>
            Enter PIN (Default: 1234)
          </label>
          <input
            id="sw-pin-input"
            type="password"
            inputMode="numeric"
            autoFocus
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="••••"
            style={{
              minHeight: '56px',
              padding: '0.7rem 1rem',
              borderRadius: '12px',
              border: '2.5px solid var(--border-strong)',
              background: 'var(--bg-surface)',
              color: 'var(--text-main)',
              fontSize: '1.25rem',
              letterSpacing: '0.3em',
            }}
          />

          {feedback && (
            <p style={{ margin: 0, color: '#D97706', fontWeight: 700, fontSize: '0.9rem' }}>
              {feedback}
            </p>
          )}

          <Button type="submit" variant="primary" size="large">
            Unlock Panel
          </Button>
        </form>
      </div>
    </div>
  );
};
