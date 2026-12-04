import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../common/Button.tsx';
import { ItemIconSvg } from '../svg/ItemIconSvg.tsx';

interface WelcomeScreenProps {
  sessionLength: number;
  onStartSession: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  sessionLength,
  onStartSession,
}) => {
  return (
    <div className="tmi-card tmi-hero-card">
      <div className="tmi-pill-tag">
        <span>★</span>
        <span>90s Home Quest • {sessionLength} Gentle Mysteries</span>
      </div>

      <div className="tmi-avatar-badge" aria-hidden="true">
        <ItemIconSvg iconKey="magnifier" size={54} />
      </div>

      <h1 className="tmi-pixel-heading" style={{ fontSize: 'var(--font-heading)', lineHeight: 1.25 }}>
        The Missing Item
      </h1>

      <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', maxWidth: '580px', margin: 0 }}>
        Neighbours and family members dropped by to help look for an everyday item around the house. Listen to what each person shares, remember who said what, and piece the clues together!
      </p>

      <div className="tmi-steps-strip" aria-label="How each mystery works">
        <div className="tmi-step-preview">
          <span className="tmi-step-num">STAGE 1</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>Listen to Clues</span>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            One friendly neighbour speaks at a time
          </span>
        </div>
        <div className="tmi-step-preview">
          <span className="tmi-step-num">STAGE 2</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>Quick Breather</span>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            A calm matching-pairs card game in between
          </span>
        </div>
        <div className="tmi-step-preview">
          <span className="tmi-step-num">STAGE 3</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>Solve Together</span>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Recall what was heard, who said it, and tap the spot
          </span>
        </div>
      </div>

      <Button
        variant="primary"
        size="large"
        onClick={onStartSession}
        style={{ width: '100%', maxWidth: '380px' }}
      >
        <span className="tmi-pixel-heading">▶ Begin Mysteries</span>
        <ArrowRight size={20} />
      </Button>
    </div>
  );
};
