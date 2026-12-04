import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { speechService } from '../../services/speechService.ts';
import type { CalibrationData } from '../../types/session.ts';
import { ItemIconSvg } from '../svg/ItemIconSvg.tsx';

interface CalibrationBlockProps {
  onComplete: (data: CalibrationData) => void;
}

const TARGETS = [
  {
    id: 'glasses' as const,
    prompt: 'Tap the reading glasses when you are ready!',
    bg: 'var(--ca-yellow-tint)',
  },
  {
    id: 'keys' as const,
    prompt: 'Tap the house keys when you are ready!',
    bg: 'var(--ca-blue-tint)',
  },
  {
    id: 'umbrella' as const,
    prompt: 'Tap the umbrella when you are ready!',
    bg: 'var(--ca-green-tint)',
  },
] as const;

export const CalibrationBlock: React.FC<CalibrationBlockProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [latencies, setLatencies] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const startRef = useRef<number>(Date.now());

  const target = TARGETS[step]!;

  useEffect(() => {
    startRef.current = Date.now();
    speechService.speak(target.prompt);
  }, [step, target.prompt]);

  const handleTap = () => {
    if (done) return;
    const elapsed = Math.max(150, Date.now() - startRef.current);
    const updated = [...latencies, elapsed];
    setLatencies(updated);

    if (step + 1 < TARGETS.length) {
      setStep(step + 1);
    } else {
      const sorted = [...updated].sort((a, b) => a - b);
      const lambdaRef = sorted[Math.floor(sorted.length / 2)] ?? 1000;
      const mean = updated.reduce((a, b) => a + b, 0) / updated.length;
      const variance = updated.reduce((a, v) => a + (v - mean) ** 2, 0) / updated.length;
      const sigmaRef = Math.max(150, Math.round(Math.sqrt(variance)));

      setDone(true);
      speechService.speak('Wonderful! Your warm-up is complete.');
      window.setTimeout(() => {
        onComplete({
          samples: updated,
          lambda_ref: lambdaRef,
          sigma_ref: sigmaRef,
          completedAt: Date.now(),
        });
      }, 900);
    }
  };

  return (
    <div className="tmi-card tmi-hero-card" style={{ maxWidth: '640px', margin: '0 auto' }}>
      <div className="tmi-pill-tag">
        <span>WARM-UP STAGE</span>
        <span>•</span>
        <span>ITEM {step + 1} OF 3</span>
      </div>

      {!done ? (
        <>
          <h2 style={{ fontSize: '1.6rem', lineHeight: 1.25 }}>{target.prompt}</h2>

          <button
            type="button"
            onClick={handleTap}
            aria-label={target.prompt}
            className="tmi-retro-tile"
            style={{
              width: '164px',
              height: '164px',
              background: target.bg,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.55rem',
            }}
          >
            <ItemIconSvg iconKey={target.id} size={74} />
            <span className="tmi-pixel-heading" style={{ color: '#1F262B', fontSize: '0.88rem' }}>
              ▶ TAP
            </span>
          </button>

          <p style={{ fontSize: '0.92rem', color: 'var(--text-dim)', margin: 0 }}>
            Take your time — this helps us pace things comfortably for you.
          </p>
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', padding: '1rem 0' }}>
          <CheckCircle size={68} color="#15803D" />
          <h2 className="tmi-pixel-heading" style={{ fontSize: '1.45rem' }}>
            Warm-Up Complete!
          </h2>
        </div>
      )}
    </div>
  );
};
