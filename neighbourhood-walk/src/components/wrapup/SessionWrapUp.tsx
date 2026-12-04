/**
 * Session Wrap-Up Component — CognitiveAssist Warm Retro-Flat Style
 */

import React, { useEffect } from 'react';
import { GuideCharacterSvg } from '../svg/GuideCharacterSvg';
import { Button } from '../common/Button';
import { MESSAGE_SERVICE } from '../../services/messageService';
import { speechService } from '../../services/speechService';
import { Sparkles, RotateCcw, ArrowLeft } from 'lucide-react';

interface SessionWrapUpProps {
  totalTrials: number;
  speechEnabled?: boolean;
  onRestart: () => void;
}

export const SessionWrapUp: React.FC<SessionWrapUpProps> = ({
  totalTrials,
  speechEnabled = true,
  onRestart,
}) => {
  const closingMessage = MESSAGE_SERVICE.getWrapUpMessage();

  useEffect(() => {
    if (speechEnabled) {
      speechService.speak(closingMessage);
    }
  }, [speechEnabled, closingMessage]);

  return (
    <div className="w-full max-w-2xl mx-auto py-4 px-2 text-center select-none animate-fade-in">
      <div className="ca-card ca-hero-card">
        <div className="ca-pill-tag" style={{ background: 'var(--ca-green-tint)' }}>
          <Sparkles size={18} />
          <span>Walk Completed Successfully</span>
        </div>

        <div className="ca-avatar-badge" style={{ background: 'var(--ca-green-tint)' }}>
          <GuideCharacterSvg size={82} expression="happy" />
        </div>

        <h1 className="ca-hero-title">Splendid Stroll Today!</h1>

        <p className="ca-hero-desc">{closingMessage}</p>

        <div className="ca-wrapup-stat">
          <div className="text-sm font-bold" style={{ color: 'var(--text-muted)' }}>
            Daily Walking Progress
          </div>
          <div className="text-2xl font-extrabold" style={{ color: 'var(--text-main)' }}>
            {totalTrials} of {totalTrials} Walks Explored
          </div>
          <p className="text-sm mt-1" style={{ color: 'var(--text-dim)' }}>
            Every stroll keeps our curiosity and neighborhood memories bright.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 w-full">
          <Button
            variant="primary"
            size="large"
            icon={<RotateCcw size={22} />}
            onClick={onRestart}
          >
            Stroll Again
          </Button>

          <a href="/app" target="_top" className="ca-btn ca-btn-outline ca-btn-lg" style={{ textDecoration: 'none' }}>
            <ArrowLeft size={20} />
            <span>Back to Games Hub</span>
          </a>
        </div>
      </div>
    </div>
  );
};
