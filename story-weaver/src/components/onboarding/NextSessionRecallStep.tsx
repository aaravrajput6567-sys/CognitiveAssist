import React, { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { speechService } from '../../services/speechService.ts';
import type { StoredRecallPrompt } from '../../types/session.ts';
import { Button } from '../common/Button.tsx';
import { StorytellerPortraitSvg } from '../svg/StorySvg.tsx';

interface NextSessionRecallStepProps {
  prompts: readonly StoredRecallPrompt[];
  onFinish: (scoreSummary: { total: number; correct: number } | null) => void;
}

/**
 * Optional start-of-session check asking 2-3 gentle, skippable questions
 * about the previous session's story (nextSessionRecall config, default OFF).
 * Never shows scores to the patient.
 */
export const NextSessionRecallStep: React.FC<NextSessionRecallStepProps> = ({
  prompts,
  onFinish,
}) => {
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const current = prompts[index];
  if (!current) {
    return null;
  }

  const handleAnswer = (answerYes: boolean) => {
    const isCorrect = answerYes !== current.isFoil;
    const nextCorrect = correctCount + (isCorrect ? 1 : 0);
    setCorrectCount(nextCorrect);

    if (index + 1 < prompts.length) {
      setIndex(index + 1);
      speechService.speak(`From "${prompts[index + 1]!.storyTitle}": ${prompts[index + 1]!.text}`);
    } else {
      onFinish({ total: prompts.length, correct: nextCorrect });
    }
  };

  return (
    <div className="sw-card sw-hero-card" style={{ maxWidth: '680px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div className="sw-pill-tag">
          <span>From Our Last Visit</span>
          <span>•</span>
          <span>{index + 1} of {prompts.length}</span>
        </div>

        <Button
          variant="outline"
          onClick={() => onFinish(null)}
          style={{ minHeight: '44px', padding: '0.35rem 0.9rem', fontSize: '0.88rem' }}
        >
          <span>Skip &amp; Start Fresh</span>
          <ArrowRight size={16} />
        </Button>
      </div>

      <StorytellerPortraitSvg size={72} />

      <h2 style={{ fontSize: '1.4rem' }}>
        Remember “{current.storyTitle}”? Was this in that story?
      </h2>

      <div className="sw-speech-bubble" style={{ textAlign: 'center' }}>
        <p className="sw-story-text" style={{ margin: 0 }}>
          “{current.text}”
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', justifyContent: 'center', width: '100%' }}>
        <Button
          variant="secondary"
          size="large"
          icon={<Check size={22} />}
          onClick={() => handleAnswer(true)}
          style={{ minWidth: '210px' }}
        >
          Yes, that was in it
        </Button>
        <Button
          variant="outline"
          size="large"
          icon={<X size={22} />}
          onClick={() => handleAnswer(false)}
          style={{ minWidth: '210px' }}
        >
          No, that wasn’t
        </Button>
      </div>
    </div>
  );
};
