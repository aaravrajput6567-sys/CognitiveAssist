/**
 * Welcome Screen — CognitiveAssist Warm Retro-Flat Style
 */

import React from 'react';
import { Footprints, ArrowRight } from 'lucide-react';
import { Button } from '../common/Button';
import { GuideCharacterSvg } from '../svg/GuideCharacterSvg';

interface WelcomeScreenProps {
  totalTrials: number;
  onStartSession: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  totalTrials,
  onStartSession,
}) => {
  return (
    <div className="w-full max-w-3xl mx-auto py-4 px-2 flex flex-col items-center text-center">
      <div className="ca-card ca-hero-card">
        <div className="ca-pill-tag">
          <span>🧭</span>
          <span>Spatial Navigation • {totalTrials} Peaceful Walks</span>
        </div>

        <div className="ca-avatar-badge">
          <GuideCharacterSvg size={82} expression="happy" />
        </div>

        <h1 className="ca-hero-title">Neighbourhood Walk</h1>

        <p className="ca-hero-desc">
          Hello! I’m Mohan. Let’s take a peaceful stroll through our town—exploring friendly landmarks, noticing shops along the way, and finding our route back.
        </p>

        {/* Simple 3-Step Visual Guide */}
        <div className="ca-steps-strip" aria-label="How this activity works">
          <div className="ca-step-preview">
            <span className="ca-step-num">1</span>
            <span className="ca-step-label">Gentle Warm-Up</span>
            <span className="ca-step-desc">3 easy taps so the walk matches your pace</span>
          </div>
          <div className="ca-step-preview">
            <span className="ca-step-num">2</span>
            <span className="ca-step-label">Guided Stroll</span>
            <span className="ca-step-desc">Walk with Mohan past shops &amp; landmarks</span>
          </div>
          <div className="ca-step-preview">
            <span className="ca-step-num">3</span>
            <span className="ca-step-label">Find Your Way</span>
            <span className="ca-step-desc">Retrace turns or spot handy shortcuts</span>
          </div>
        </div>

        <Button
          variant="primary"
          size="large"
          icon={<Footprints size={24} />}
          onClick={onStartSession}
          className="w-full sm:w-auto min-w-[280px]"
        >
          <span>Begin Our Walk</span>
          <ArrowRight size={20} />
        </Button>
      </div>
    </div>
  );
};
