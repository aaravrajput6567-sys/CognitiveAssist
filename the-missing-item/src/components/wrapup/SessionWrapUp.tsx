import React, { useEffect } from 'react';
import { Award, CheckCircle2, RotateCcw, ArrowLeft } from 'lucide-react';
import { MESSAGE_SERVICE } from '../../services/messageService.ts';
import { speechService } from '../../services/speechService.ts';
import { Button } from '../common/Button.tsx';

interface SessionWrapUpProps {
  solvedCount: number;
  totalTrials: number;
  onRestart: () => void;
}

export const SessionWrapUp: React.FC<SessionWrapUpProps> = ({
  solvedCount,
  totalTrials,
  onRestart,
}) => {
  const closing = MESSAGE_SERVICE.getWrapUpMessage();

  useEffect(() => {
    speechService.speak(`${solvedCount} of ${totalTrials} mysteries explored together. ${closing}`);
  }, [solvedCount, totalTrials, closing]);

  return (
    <div className="tmi-card tmi-hero-card" style={{ maxWidth: '640px', margin: '0 auto' }}>
      <div
        className="tmi-avatar-badge"
        style={{ background: 'var(--ca-green-tint)', color: '#15803D' }}
        aria-hidden="true"
      >
        <Award size={46} />
      </div>

      <div className="tmi-pill-tag" style={{ background: 'var(--ca-green-tint)' }}>
        <CheckCircle2 size={18} color="#15803D" />
        <span>{solvedCount} of {totalTrials} mysteries solved together</span>
      </div>

      <h1 style={{ fontSize: '1.8rem' }}>Wonderful Teamwork Today!</h1>

      <p style={{ margin: 0, color: 'var(--text-muted)', maxWidth: '520px', fontSize: '1.02rem' }}>
        {closing}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem', marginTop: '0.25rem' }}>
        <Button variant="primary" size="large" icon={<RotateCcw size={20} />} onClick={onRestart}>
          Play Another Round
        </Button>
        <a href="/app" className="tmi-btn tmi-btn-outline tmi-btn-lg" style={{ textDecoration: 'none' }}>
          <ArrowLeft size={20} />
          <span>Back to Games Hub</span>
        </a>
      </div>
    </div>
  );
};
