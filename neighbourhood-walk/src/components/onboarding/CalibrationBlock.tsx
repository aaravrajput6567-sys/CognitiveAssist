/**
 * Calibration Block — CognitiveAssist Warm Retro-Flat Style
 */

import React, { useState, useEffect, useRef } from 'react';
import type { CalibrationData } from '../../types/session';
import { GuideCharacterSvg } from '../svg/GuideCharacterSvg';

interface CalibrationBlockProps {
  onComplete: (data: CalibrationData) => void;
}

interface TargetConfig {
  name: string;
  instruction: string;
  iconSvg: React.ReactNode;
  bg: string;
}

const TARGETS: TargetConfig[] = [
  {
    name: 'Green Leaf',
    instruction: 'Tap the green leaf when it appears!',
    bg: 'var(--ca-green-tint)',
    iconSvg: (
      <svg width={58} height={58} viewBox="0 0 24 24" fill="none" stroke="#2E681C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    ),
  },
  {
    name: 'Sunny Sunflower',
    instruction: 'Tap the bright sunflower when it appears!',
    bg: 'var(--ca-yellow-tint)',
    iconSvg: (
      <svg width={58} height={58} viewBox="0 0 24 24" fill="none" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" fill="#F4B840" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    ),
  },
  {
    name: 'Blue Songbird',
    instruction: 'Tap the blue songbird when it appears!',
    bg: 'var(--ca-blue-tint)',
    iconSvg: (
      <svg width={58} height={58} viewBox="0 0 24 24" fill="none" stroke="#3D76A8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 7h.01M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 18Z" />
        <path d="m20 7 2 .5-2 .5" />
        <path d="M10 18v3" />
        <path d="M14 17.75V21" />
      </svg>
    ),
  },
];

export const CalibrationBlock: React.FC<CalibrationBlockProps> = ({ onComplete }) => {
  const [step, setStep] = useState<number>(0);
  const [isWaitingForTarget, setIsWaitingForTarget] = useState<boolean>(true);
  const [targetVisible, setTargetVisible] = useState<boolean>(false);
  const [latencies, setLatencies] = useState<number[]>([]);
  const appearanceTimeRef = useRef<number>(0);

  const currentTarget = TARGETS[step]!;

  useEffect(() => {
    setIsWaitingForTarget(true);
    setTargetVisible(false);

    const delay = 1000 + Math.random() * 1000;
    const timer = setTimeout(() => {
      setIsWaitingForTarget(false);
      setTargetVisible(true);
      appearanceTimeRef.current = performance.now();
    }, delay);

    return () => clearTimeout(timer);
  }, [step]);

  const handleTargetTap = () => {
    if (!targetVisible) return;

    const reactionTime = performance.now() - appearanceTimeRef.current;
    const newLatencies = [...latencies, Math.max(100, Math.round(reactionTime))];
    setLatencies(newLatencies);

    if (step < 2) {
      setStep(step + 1);
    } else {
      const sorted = [...newLatencies].sort((a, b) => a - b);
      const median = sorted[1]!;

      const mean = newLatencies.reduce((a, b) => a + b, 0) / newLatencies.length;
      const variance =
        newLatencies.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / newLatencies.length;
      const stdDev = Math.sqrt(variance);

      onComplete({
        samples: newLatencies,
        lambda_ref: median,
        sigma_ref: Math.max(80, Math.round(stdDev)),
      });
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-4 px-2 text-center select-none">
      <div className="ca-card ca-hero-card">
        <div className="ca-pill-tag">
          <span>Gentle Warm-Up</span>
          <span>•</span>
          <span>Step {step + 1} of 3</span>
        </div>

        <GuideCharacterSvg size={72} expression="encouraging" />

        <h2 className="ca-hero-title" style={{ fontSize: '1.65rem' }}>
          {currentTarget.instruction}
        </h2>

        <div className="ca-calibration-stage">
          {isWaitingForTarget && (
            <p className="text-lg font-semibold" style={{ color: 'var(--text-muted)' }}>
              Get ready… watching closely…
            </p>
          )}

          {targetVisible && (
            <button
              onClick={handleTargetTap}
              className="ca-calibration-target"
              style={{ background: currentTarget.bg }}
              aria-label={`Tap the ${currentTarget.name}`}
              autoFocus
            >
              {currentTarget.iconSvg}
              <span className="font-extrabold text-lg" style={{ color: '#23292D' }}>
                TAP ME!
              </span>
            </button>
          )}
        </div>

        <p className="text-sm font-medium" style={{ color: 'var(--text-dim)' }}>
          Take your time — there is no rush at all.
        </p>
      </div>
    </div>
  );
};
