import React, { useState, useEffect, useRef } from 'react';
import { Sun, Coffee, Leaf, CheckCircle } from 'lucide-react';
import { i18n } from '../../i18n/i18n.ts';
import { speechService } from '../../services/speechService.ts';
import { storageService } from '../../services/storageService.ts';
import type { CalibrationData } from '../../types/session.ts';

interface CalibrationBlockProps {
  onComplete: (lambdaRef: number) => void;
}

const CALIBRATION_STEPS = [
  {
    id: 'sun',
    instructionKey: 'calibration.tap_1',
    defaultText: 'Tap the bright morning sun',
    icon: Sun,
    color: '#D97706',
    bg: 'var(--bg-yellow-tint)',
  },
  {
    id: 'coffee',
    instructionKey: 'calibration.tap_2',
    defaultText: 'Tap the warm coffee cup',
    icon: Coffee,
    color: '#3D76A8',
    bg: 'var(--bg-blue-tint)',
  },
  {
    id: 'leaf',
    instructionKey: 'calibration.tap_3',
    defaultText: 'Tap the green garden leaf',
    icon: Leaf,
    color: '#3B8226',
    bg: 'var(--bg-green-tint)',
  },
];

export const CalibrationBlock: React.FC<CalibrationBlockProps> = ({ onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [latencies, setLatencies] = useState<number[]>([]);
  const [isDone, setIsDone] = useState(false);
  const stepStartTimeRef = useRef<number>(Date.now());

  const currentStep = CALIBRATION_STEPS[currentStepIndex];

  useEffect(() => {
    stepStartTimeRef.current = Date.now();
    if (currentStep) {
      const text = i18n.t(currentStep.instructionKey) || currentStep.defaultText;
      speechService.speak(text);
    }
  }, [currentStepIndex, currentStep]);

  const handleTap = async () => {
    const elapsed = Date.now() - stepStartTimeRef.current;
    const updatedLatencies = [...latencies, elapsed];
    setLatencies(updatedLatencies);

    if (currentStepIndex + 1 < CALIBRATION_STEPS.length) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      const sorted = [...updatedLatencies].sort((a, b) => a - b);
      const medianLatency = sorted[Math.floor(sorted.length / 2)];

      const calibrationRecord: CalibrationData = {
        latencies: updatedLatencies,
        lambda_ref: medianLatency,
        completedAt: Date.now(),
      };

      await storageService.saveCalibration(calibrationRecord);
      setIsDone(true);
      speechService.speak(i18n.t('calibration.completed'));

      setTimeout(() => {
        onComplete(medianLatency);
      }, 1000);
    }
  };

  const IconComponent = currentStep?.icon;

  return (
    <div className="main-content" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div
        className="mrb-card"
        style={{
          maxWidth: '620px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--space-md)',
          textAlign: 'center',
        }}
      >
        <div className="mrb-pill-tag">
          <span>{i18n.t('calibration.title')}</span>
          <span>•</span>
          <span>Step {Math.min(currentStepIndex + 1, 3)} of 3</span>
        </div>

        {!isDone && currentStep && (
          <>
            <h2 style={{ fontSize: 'var(--font-heading)', lineHeight: 1.25 }}>
              {i18n.t(currentStep.instructionKey) || currentStep.defaultText}
            </h2>

            <button
              onClick={handleTap}
              aria-label={i18n.t(currentStep.instructionKey) || currentStep.defaultText}
              style={{
                width: '156px',
                height: '156px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: currentStep.bg,
                border: '3px solid var(--border-strong)',
                boxShadow: 'var(--shadow-card)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: currentStep.color,
                transition: 'transform 0.14s ease, box-shadow 0.14s ease',
              }}
              onMouseDown={(e) => (e.currentTarget.style.transform = 'translate(2px, 2px)')}
              onMouseUp={(e) => (e.currentTarget.style.transform = 'translate(0, 0)')}
            >
              {IconComponent && <IconComponent size={78} />}
            </button>

            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '460px' }}>
              {i18n.t('calibration.instruction')}
            </p>
          </>
        )}

        {isDone && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-sm)', padding: '1rem 0' }}>
            <CheckCircle size={72} color="var(--success-glow)" />
            <h2 style={{ fontSize: 'var(--font-heading)' }}>
              {i18n.t('calibration.completed')}
            </h2>
          </div>
        )}
      </div>
    </div>
  );
};
