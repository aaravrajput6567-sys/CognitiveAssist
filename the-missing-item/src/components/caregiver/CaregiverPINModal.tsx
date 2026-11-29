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
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === correctPin) {
      setPin('');
      setError('');
      onAuthenticated();
      onClose();
    } else {
      setError('PIN did not match. Default research PIN is 1234.');
    }
  };

  return (
    <div className="tmi-modal-backdrop" role="dialog" aria-modal="true" aria-label="Caregiver PIN">
      <div className="tmi-modal-card" style={{ maxWidth: '420px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={20} />
            <h2 style={{ fontSize: '1.25rem' }}>Caregiver &amp; Clinician Access</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close PIN modal"
            style={{ background: 'transparent', border: 'none', color: 'var(--text-main)' }}
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <label style={{ fontWeight: 700, fontSize: '0.94rem' }}>
            Enter 4-Digit Caregiver PIN
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="••••"
              maxLength={4}
              autoFocus
              style={{
                width: '100%',
                marginTop: '0.4rem',
                padding: '0.7rem 0.9rem',
                borderRadius: '12px',
                border: '2px solid var(--border-strong)',
                background: 'var(--bg-surface-elevated)',
                color: 'var(--text-main)',
                letterSpacing: '0.35em',
                fontWeight: 800,
              }}
            />
          </label>

          {error && <p style={{ margin: 0, color: '#DC2626', fontSize: '0.86rem', fontWeight: 700 }}>{error}</p>}

          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Unlock Panel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
