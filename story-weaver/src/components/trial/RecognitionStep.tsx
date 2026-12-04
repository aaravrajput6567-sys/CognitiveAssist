import React, { useEffect, useRef, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { speechService } from '../../services/speechService.ts';
import type { HintLevel } from '../../types/session.ts';
import type { RecognitionStatement } from '../../types/story.ts';
import { Button } from '../common/Button.tsx';
import { BeatSceneSvg } from '../svg/StorySvg.tsx';

interface RecognitionStepProps {
  statements: readonly RecognitionStatement[];
  hintLevel: HintLevel;
  onStatementResponded: (params: {
    statement: RecognitionStatement;
    response: 'yes' | 'no';
    correct: boolean;
    latencyMs: number;
  }) => void;
  onComplete: (responses: Record<string, 'yes' | 'no'>, latencies: number[]) => void;
}

export const RecognitionStep: React.FC<RecognitionStepProps> = ({
  statements,
  hintLevel,
  onStatementResponded,
  onComplete,
}) => {
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, 'yes' | 'no'>>({});
  const [latencies, setLatencies] = useState<number[]>([]);
  const [stamped, setStamped] = useState(false);
  const shownAtRef = useRef<number>(Date.now());

  const current = statements[index];

  useEffect(() => {
    shownAtRef.current = Date.now();
    setStamped(false);
    if (current) {
      speechService.speak(current.text);
    }
  }, [index, current]);

  if (!current) return null;

  const handleAnswer = (choice: 'yes' | 'no') => {
    if (stamped) return;
    const latencyMs = Math.max(100, Date.now() - shownAtRef.current);
    const expected = current.isFoil ? 'no' : 'yes';
    const correct = choice === expected;

    onStatementResponded({ statement: current, response: choice, correct, latencyMs });

    const updatedResponses = { ...responses, [current.id]: choice };
    const updatedLatencies = [...latencies, latencyMs];
    setResponses(updatedResponses);
    setLatencies(updatedLatencies);
    setStamped(true);

    window.setTimeout(() => {
      if (index + 1 < statements.length) {
        setIndex(index + 1);
      } else {
        onComplete(updatedResponses, updatedLatencies);
      }
    }, 320);
  };

  return (
    <div className="sw-card sw-animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', alignItems: 'center', textAlign: 'center' }}>
      <div className="sw-pill-tag">
        <span>Story Scrapbook Check</span>
        <span>•</span>
        <span>Postcard {index + 1} of {statements.length}</span>
      </div>

      <BeatSceneSvg sceneKey={current.sceneKey} height={hintLevel >= 2 ? 190 : 165} />

      <div key={current.id} className="sw-postcard sw-animate-pop">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginBottom: '0.35rem', fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-muted)' }}>
          <Sparkles size={15} color="#D97706" />
          <span>STORY POSTCARD</span>
        </div>
        <p className="sw-story-text" style={{ margin: 0 }}>
          “{current.text}”
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem', justifyContent: 'center', width: '100%' }}>
        <Button
          variant="secondary"
          size="large"
          disabled={stamped}
          icon={<Check size={22} />}
          onClick={() => handleAnswer('yes')}
          style={{ minWidth: '240px' }}
        >
          Yes, that’s in our story
        </Button>

        <Button
          variant="outline"
          size="large"
          disabled={stamped}
          icon={<X size={22} />}
          onClick={() => handleAnswer('no')}
          style={{ minWidth: '240px' }}
        >
          No, that wasn’t
        </Button>
      </div>
    </div>
  );
};
