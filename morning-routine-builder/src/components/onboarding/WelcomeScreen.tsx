import React from 'react';
import { Sun, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '../common/Button.tsx';
import { i18n } from '../../i18n/i18n.ts';

interface WelcomeScreenProps {
  sessionLength: number;
  onStartCalibration: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  sessionLength,
  onStartCalibration,
}) => {
  return (
    <div className="main-content" style={{ justifyContent: 'center' }}>
      <div className="mrb-card mrb-hero-card">
        <div className="mrb-pill-tag">
          <span>☀️</span>
          <span>Daily Routine Memory • {sessionLength} Gentle Rounds</span>
        </div>

        <div className="mrb-icon-badge" aria-hidden="true">
          <Sun size={42} />
        </div>

        <h1 style={{ fontSize: 'var(--font-heading)', lineHeight: 1.2 }}>
          {i18n.t('onboarding.welcome')}
        </h1>

        <p
          style={{
            fontSize: '1.05rem',
            color: 'var(--text-muted)',
            maxWidth: '560px',
            margin: '0 auto',
          }}
        >
          {i18n.t('onboarding.instructions')}
        </p>

        {/* Simple 3-Step Visual Guide */}
        <div className="mrb-steps-strip" aria-label="How this activity works">
          <div className="mrb-step-preview">
            <span className="mrb-step-num">1</span>
            <span className="mrb-step-label">Gentle Warm-Up</span>
            <span className="mrb-step-desc">3 relaxed taps to set your comfortable pace</span>
          </div>
          <div className="mrb-step-preview">
            <span className="mrb-step-num">2</span>
            <span className="mrb-step-label">Watch the Steps</span>
            <span className="mrb-step-desc">See familiar morning activities one by one</span>
          </div>
          <div className="mrb-step-preview">
            <span className="mrb-step-num">3</span>
            <span className="mrb-step-label">Put in Order</span>
            <span className="mrb-step-desc">Tap the cards back in the order you recall</span>
          </div>
        </div>

        <Button
          variant="primary"
          size="large"
          onClick={onStartCalibration}
          style={{ width: '100%', maxWidth: '420px', marginTop: '0.25rem' }}
        >
          <Sparkles size={24} />
          <span>Start Morning Practice</span>
          <ArrowRight size={22} />
        </Button>
      </div>
    </div>
  );
};
