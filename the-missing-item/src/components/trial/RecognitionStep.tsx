import React, { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { speechService } from '../../services/speechService.ts';
import type { RecognitionStatement } from '../../types/puzzle.ts';
import { Button } from '../common/Button.tsx';

interface RecognitionStepProps {
  statements: readonly RecognitionStatement[];
  onStatementResponded: (params: {
    statement: RecognitionStatement;
    response: 'heard' | 'not_heard';
    correct: boolean;
    latencyMs: number;
  }) => void;
  onComplete: (responses: Record<string, 'heard' | 'not_heard'>, latencies: number[]) => void;
}

export const RecognitionStep: React.FC<RecognitionStepProps> = ({
  statements,
  onStatementResponded,
  onComplete,
}) => {
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, 'heard' | 'not_heard'>>({});
  const [latencies, setLatencies] = useState<number[]>([]);
  const shownAtRef = useRef<number>(Date.now());

  const current = statements[index];

  useEffect(() => {
    shownAtRef.current = Date.now();
    if (current) {
      speechService.speak(`Did someone tell you: ${current.text}`);
    }
  }, [index, current]);

  if (!current) return null;

  const handleAnswer = (choice: 'heard' | 'not_heard') => {
    const latencyMs = Math.max(100, Date.now() - shownAtRef.current);
    const expected = current.isFoil ? 'not_heard' : 'heard';
    const correct = choice === expected;

    onStatementResponded({ statement: current, response: choice, correct, latencyMs });

    const updatedResponses = { ...responses, [current.id]: choice };
    const updatedLatencies = [...latencies, latencyMs];
    setResponses(updatedResponses);
    setLatencies(updatedLatencies);

    if (index + 1 < statements.length) {
      setIndex(index + 1);
    } else {
      onComplete(updatedResponses, updatedLatencies);
    }
  };

  return (
    <div className="tmi-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', alignItems: 'center', textAlign: 'center' }}>
      <div className="tmi-pill-tag">
        <span>Step 1 of 3: Clue Check</span>
        <span>•</span>
        <span>Statement {index + 1} of {statements.length}</span>
      </div>

      <h2 style={{ fontSize: '1.5rem' }}>Did someone share this clue with you?</h2>

      <div className="tmi-speech-bubble" style={{ maxWidth: '620px', textAlign: 'center' }}>
        <span className="tmi-dialogue-tag">CLUE CHECK</span>
        <p style={{ margin: 0, fontSize: '1.18rem', fontWeight: 700, color: '#1F262B' }}>
          “{current.text}”
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem', justifyContent: 'center', width: '100%' }}>
        <Button
          variant="secondary"
          size="large"
          icon={<Check size={22} />}
          onClick={() => handleAnswer('heard')}
          style={{ minWidth: '210px' }}
        >
          Heard it
        </Button>

        <Button
          variant="outline"
          size="large"
          icon={<X size={22} />}
          onClick={() => handleAnswer('not_heard')}
          style={{ minWidth: '210px' }}
        >
          Didn’t hear it
        </Button>
      </div>
    </div>
  );
};
