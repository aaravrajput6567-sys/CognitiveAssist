import React, { useEffect } from 'react';
import { CheckCircle2, RotateCcw, ArrowLeft } from 'lucide-react';
import { MESSAGE_SERVICE } from '../../services/messageService.ts';
import { speechService } from '../../services/speechService.ts';
import { Button } from '../common/Button.tsx';
import { ItemIconSvg } from '../svg/ItemIconSvg.tsx';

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
        style={{ background: 'var(--ca-green-tint)' }}
        aria-hidden="true"
      >
        <ItemIconSvg iconKey="trophy" size={56} />
      </div>

      <div className="tmi-pill-tag" style={{ background: 'var(--ca-green-tint)' }}>
        <CheckCircle2 size={18} color="#15803D" />
        <span>{solvedCount} of {totalTrials} mysteries solved together</span>
      </div>

      <h1 className="tmi-pixel-heading" style={{ fontSize: '1.5rem' }}>
        Quest Clear!
      </h1>

      <p style={{ margin: 0, color: 'var(--text-muted)', maxWidth: '520px', fontSize: '1.05rem' }}>
        {closing}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem', marginTop: '0.25rem' }}>
        <Button variant="primary" size="large" icon={<RotateCcw size={20} />} onClick={onRestart}>
          <span className="tmi-pixel-heading">▶ Play Again</span>
        </Button>
        <a href="/app" target="_top" className="tmi-btn tmi-btn-outline tmi-btn-lg" style={{ textDecoration: 'none' }}>
          <ArrowLeft size={20} />
          <span>Back to Games Hub</span>
        </a>
      </div>
    </div>
  );
};
