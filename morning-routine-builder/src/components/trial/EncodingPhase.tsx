import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../common/Button.tsx';
import { IconRenderer } from '../common/IconRenderer.tsx';
import { i18n } from '../../i18n/i18n.ts';
import { speechService } from '../../services/speechService.ts';
import { DIFFICULTY_CONFIG } from '../../config/difficultyConfig.ts';
import type { RoutineStep } from '../../types/routine.ts';

interface EncodingPhaseProps {
  routineTitle: string;
  targetSteps: RoutineStep[];
  onComplete: () => void;
}

export const EncodingPhase: React.FC<EncodingPhaseProps> = ({
  routineTitle,
  targetSteps,
  onComplete,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const timerRef = useRef<number | null>(null);

  const currentStep = targetSteps[currentStepIndex];

  useEffect(() => {
    if (!currentStep) return;

    speechService.speak(currentStep.defaultText);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      advanceStep();
    }, DIFFICULTY_CONFIG.ENCODING_STEP_DURATION_SEC * 1000);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [currentStepIndex, currentStep]);

  const advanceStep = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);

    if (currentStepIndex + 1 < targetSteps.length) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="main-content" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div
        className="mrb-card"
        style={{
          maxWidth: '680px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--space-md)',
          textAlign: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
          <span className="mrb-pill-tag">{routineTitle}</span>
          <h2 style={{ fontSize: 'var(--font-heading)', marginTop: '0.25rem' }}>
            {i18n.t('encoding.header')}
          </h2>
          <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {i18n.t('encoding.step_progress', {
              current: currentStepIndex + 1,
              total: targetSteps.length,
            })}
          </span>
        </div>

        {/* Step dots */}
        <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }} aria-hidden="true">
          {targetSteps.map((s, idx) => (
            <span
              key={s.id}
              style={{
                width: idx === currentStepIndex ? '26px' : '10px',
                height: '10px',
                borderRadius: 'var(--radius-pill)',
                background: idx <= currentStepIndex ? 'var(--accent)' : 'var(--bg-surface-elevated)',
                border: '1.5px solid var(--border-strong)',
                transition: 'width 0.2s ease',
              }}
            />
          ))}
        </div>

        {currentStep && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.85rem',
              padding: '1.5rem 1.25rem',
              background: 'var(--bg-blue-tint)',
              border: '2.5px solid var(--border-strong)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-subtle)',
              width: '100%',
              maxWidth: '520px',
            }}
          >
            <div
              style={{
                width: '86px',
                height: '86px',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--bg-surface)',
                border: '2.5px solid var(--border-strong)',
                boxShadow: 'var(--shadow-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--brand-blue)',
              }}
            >
              <IconRenderer name={currentStep.iconKey} size={46} />
            </div>

            <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.3 }}>
              {currentStep.defaultText}
            </p>
          </div>
        )}

        <Button
          variant="primary"
          size="large"
          onClick={advanceStep}
          style={{ minWidth: '240px' }}
          aria-label={
            currentStepIndex + 1 < targetSteps.length
              ? `${i18n.t('btn.next')} step`
              : 'Continue to next phase'
          }
        >
          <span>
            {currentStepIndex + 1 < targetSteps.length
              ? i18n.t('btn.next')
              : i18n.t('btn.continue')}
          </span>
          <ArrowRight size={22} />
        </Button>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-dim)' }}>
          {i18n.t('encoding.hint')}
        </p>
      </div>
    </div>
  );
};
