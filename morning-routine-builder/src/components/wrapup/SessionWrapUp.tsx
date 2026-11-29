import React, { useEffect } from 'react';
import { Award, Heart, CheckCircle2, RotateCcw, Home } from 'lucide-react';
import { Button } from '../common/Button.tsx';
import { i18n } from '../../i18n/i18n.ts';
import { speechService } from '../../services/speechService.ts';

interface SessionWrapUpProps {
  completedTrialsCount: number;
  totalTrialsCount: number;
  onRestart: () => void;
  onReturnHome: () => void;
}

export const SessionWrapUp: React.FC<SessionWrapUpProps> = ({
  completedTrialsCount,
  totalTrialsCount,
  onRestart,
  onReturnHome,
}) => {
  useEffect(() => {
    const text = `${i18n.t('wrapup.title')}. ${i18n.t('wrapup.completed_message', { count: completedTrialsCount })}. ${i18n.t('wrapup.encouragement')}`;
    speechService.speak(text);
  }, [completedTrialsCount]);

  return (
    <div className="main-content" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div
        className="mrb-card"
        style={{
          maxWidth: '640px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--space-md)',
        }}
      >
        <div
          className="mrb-icon-badge"
          style={{ width: '88px', height: '88px', background: 'var(--bg-green-tint)', color: 'var(--success-glow)' }}
        >
          <Award size={50} />
        </div>

        <h1 style={{ fontSize: 'var(--font-heading)', lineHeight: 1.2 }}>
          {i18n.t('wrapup.title')}
        </h1>

        <div
          className="mrb-pill-tag"
          style={{
            background: 'var(--bg-green-tint)',
            padding: '0.55rem 1.25rem',
            fontSize: '1.05rem',
          }}
        >
          <CheckCircle2 size={22} color="var(--success-glow)" />
          <span>
            {completedTrialsCount} of {totalTrialsCount} morning routines completed
          </span>
        </div>

        <p style={{ fontSize: '1rem', color: 'var(--text-muted)', maxWidth: '520px' }}>
          {i18n.t('wrapup.encouragement')}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#D97706', fontWeight: 700, fontSize: '0.9rem' }}>
          <Heart size={18} fill="#F4B840" />
          <span>{i18n.t('wrapup.progress_note', { count: completedTrialsCount })}</span>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0.75rem',
            width: '100%',
            marginTop: '0.25rem',
          }}
        >
          <Button variant="primary" size="large" onClick={onReturnHome}>
            <Home size={22} />
            <span>Back to Start</span>
          </Button>

          <Button variant="secondary" size="large" onClick={onRestart}>
            <RotateCcw size={20} />
            <span>Practice Again</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
