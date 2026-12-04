import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, User } from 'lucide-react';
import { speechService } from '../../services/speechService.ts';
import type { StoryFact } from '../../types/story.ts';
import { Button } from '../common/Button.tsx';
import { StorytellerPortraitSvg } from '../svg/StorySvg.tsx';

interface SourceStepProps {
  facts: readonly StoryFact[];
  onComplete: () => void;
}

/**
 * Optional source check (config sourceQuestions = false by default):
 * "Did you choose this detail, or did the storyteller?"
 */
export const SourceStep: React.FC<SourceStepProps> = ({ facts, onComplete }) => {
  const sampleFacts = facts.slice(0, 3);
  const [idx, setIdx] = useState(0);
  const shownAtRef = useRef<number>(Date.now());

  const current = sampleFacts[idx];

  useEffect(() => {
    shownAtRef.current = Date.now();
    if (current) {
      speechService.speak(`Who chose the detail: ${current.canonicalValue}?`);
    }
  }, [idx, current]);

  if (!current) {
    onComplete();
    return null;
  }

  const handlePick = () => {
    if (idx + 1 < sampleFacts.length) {
      setIdx(idx + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="sw-card sw-hero-card" style={{ maxWidth: '660px', margin: '0 auto' }}>
      <div className="sw-pill-tag">
        <span>Story Origin</span>
        <span>•</span>
        <span>Detail {idx + 1} of {sampleFacts.length}</span>
      </div>

      <StorytellerPortraitSvg size={74} />

      <h2 style={{ fontSize: '1.45rem' }}>
        Did you choose this detail, or did Dadi Asha share it?
      </h2>

      <div className="sw-speech-bubble" style={{ textAlign: 'center' }}>
        <p className="sw-story-text" style={{ margin: 0 }}>
          “{current.canonicalValue}”
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', justifyContent: 'center', width: '100%' }}>
        <Button
          variant="primary"
          size="large"
          icon={<User size={22} />}
          onClick={handlePick}
          style={{ minWidth: '230px' }}
        >
          I Chose It
        </Button>
        <Button
          variant="outline"
          size="large"
          icon={<Sparkles size={22} />}
          onClick={handlePick}
          style={{ minWidth: '230px' }}
        >
          Dadi Asha Shared It
        </Button>
      </div>
    </div>
  );
};
