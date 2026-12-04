import React from 'react';
import { BookOpen, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '../common/Button.tsx';
import { StorytellerPortraitSvg } from '../svg/StorySvg.tsx';

interface WelcomeScreenProps {
  sessionLength: number;
  onStartSession: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  sessionLength,
  onStartSession,
}) => {
  return (
    <div className="sw-card sw-hero-card sw-animate-pop">
      <div className="sw-pill-tag">
        <BookOpen size={16} />
        <span>Interactive Picture-Book • {sessionLength} Stories Together</span>
      </div>

      <StorytellerPortraitSvg size={96} />

      <h1 style={{ fontSize: '1.95rem', lineHeight: 1.2 }}>Story Weaver</h1>

      <p style={{ fontSize: '1.08rem', color: 'var(--text-muted)', maxWidth: '610px', margin: 0 }}>
        Namaste! Sit with Dadi Asha to shape lively Indian storybook tales together. Pick sweet treats, friendly birds, and colourful crafts — watch each choice pop right into the illustrated scene!
      </p>

      <div className="sw-steps-strip" aria-label="How each story works">
        <div className="sw-step-preview">
          <span className="sw-step-num">1</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>Shape the Scene</span>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Pick details &amp; tap fun props inside the picture
          </span>
        </div>
        <div className="sw-step-preview">
          <span className="sw-step-num">2</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>Cozy Card Game</span>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Flip &amp; match cheerful pairs in between chapters
          </span>
        </div>
        <div className="sw-step-preview">
          <span className="sw-step-num">3</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>Scrapbook &amp; Comic</span>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Sort story postcards and build your comic strip
          </span>
        </div>
      </div>

      <Button
        variant="primary"
        size="large"
        icon={<Sparkles size={22} />}
        onClick={onStartSession}
        style={{ width: '100%', maxWidth: '380px' }}
      >
        <span>Open Storybook</span>
        <ArrowRight size={20} />
      </Button>
    </div>
  );
};
