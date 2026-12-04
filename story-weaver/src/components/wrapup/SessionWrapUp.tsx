import React, { useEffect } from 'react';
import { Award, CheckCircle2, RotateCcw, ArrowLeft } from 'lucide-react';
import { MESSAGE_SERVICE } from '../../services/messageService.ts';
import { speechService } from '../../services/speechService.ts';
import { Button } from '../common/Button.tsx';

interface SessionWrapUpProps {
  storiesToldCount: number;
  totalTrials: number;
  onRestart: () => void;
}

export const SessionWrapUp: React.FC<SessionWrapUpProps> = ({
  storiesToldCount,
  totalTrials,
  onRestart,
}) => {
  const closing = MESSAGE_SERVICE.getWrapUpMessage();

  useEffect(() => {
    speechService.speak(`${storiesToldCount} of ${totalTrials} stories woven together. ${closing}`);
  }, [storiesToldCount, totalTrials, closing]);

  return (
    <div className="sw-card sw-hero-card" style={{ maxWidth: '640px', margin: '0 auto' }}>
      <div
        className="sw-avatar-badge"
        style={{ background: 'var(--ca-green-tint)', color: '#15803D' }}
        aria-hidden="true"
      >
        <Award size={46} />
      </div>

      <div className="sw-pill-tag" style={{ background: 'var(--ca-green-tint)' }}>
        <CheckCircle2 size={18} color="#15803D" />
        <span>{storiesToldCount} of {totalTrials} stories told</span>
      </div>

      <h1 style={{ fontSize: '1.8rem' }}>Lovely Storytelling Today!</h1>

      <p style={{ margin: 0, color: 'var(--text-muted)', maxWidth: '520px', fontSize: '1.05rem' }}>
        {closing}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem', marginTop: '0.25rem' }}>
        <Button variant="primary" size="large" icon={<RotateCcw size={20} />} onClick={onRestart}>
          Weave Another Session
        </Button>
        <a href="/app" target="_top" className="sw-btn sw-btn-outline sw-btn-lg" style={{ textDecoration: 'none' }}>
          <ArrowLeft size={20} />
          <span>Back to Games Hub</span>
        </a>
      </div>
    </div>
  );
};
