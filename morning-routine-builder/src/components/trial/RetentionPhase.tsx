import React, { useState, useEffect } from 'react';
import { Heart, Sparkles, ArrowRight, UserCheck } from 'lucide-react';
import { Button } from '../common/Button.tsx';
import { IconRenderer } from '../common/IconRenderer.tsx';
import { i18n } from '../../i18n/i18n.ts';
import { speechService } from '../../services/speechService.ts';
import { NEIGHBOR_DISTRACTORS, type NeighborQuestion } from '../../config/retentionDistractors.ts';
import { getRetentionDelaySeconds } from '../../services/difficulty.ts';

interface RetentionPhaseProps {
  delta: number;
  trialIndex: number;
  onComplete: () => void;
}

export const RetentionPhase: React.FC<RetentionPhaseProps> = ({
  delta,
  trialIndex,
  onComplete,
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isDelayMet, setIsDelayMet] = useState(false);

  const question: NeighborQuestion =
    NEIGHBOR_DISTRACTORS[trialIndex % NEIGHBOR_DISTRACTORS.length];

  const delaySeconds = getRetentionDelaySeconds(delta);

  useEffect(() => {
    const fullSpeech = `${question.contextText}. ${question.questionText}`;
    speechService.speak(fullSpeech);

    const timer = setTimeout(() => {
      setIsDelayMet(true);
    }, delaySeconds * 1000);

    return () => clearTimeout(timer);
  }, [question, delaySeconds]);

  const handleSelectOption = (optionId: string, label: string) => {
    setSelectedOptionId(optionId);
    speechService.speak(`Lovely choice: ${label}`);
  };

  return (
    <div className="main-content" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div
        className="mrb-card"
        style={{
          maxWidth: '720px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--space-md)',
          textAlign: 'center',
        }}
      >
        <div className="mrb-pill-tag" style={{ background: 'var(--bg-green-tint)' }}>
          <UserCheck size={18} />
          <span>Neighbor Savitri stopped by</span>
        </div>

        <p style={{ fontSize: '0.98rem', color: 'var(--text-muted)', fontStyle: 'italic', maxWidth: '560px' }}>
          “{question.contextText}”
        </p>

        <h2 style={{ fontSize: 'var(--font-heading)', lineHeight: 1.25, maxWidth: '620px' }}>
          {question.questionText}
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: '0.85rem',
            width: '100%',
            maxWidth: '620px',
          }}
        >
          {question.options.map((option) => {
            const isSelected = selectedOptionId === option.id;
            return (
              <button
                key={option.id}
                onClick={() => handleSelectOption(option.id, option.label)}
                aria-pressed={isSelected}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  background: isSelected ? 'var(--bg-yellow-tint)' : 'var(--bg-card)',
                  border: '2.5px solid var(--border-strong)',
                  boxShadow: isSelected ? 'var(--shadow-card)' : 'var(--shadow-subtle)',
                  cursor: 'pointer',
                  color: 'var(--text-main)',
                  transform: isSelected ? 'translate(-1.5px, -1.5px)' : 'none',
                  transition: 'transform 0.14s ease, box-shadow 0.14s ease, background 0.14s ease',
                }}
              >
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-elevated)',
                    border: '2px solid var(--border-strong)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: option.color || 'var(--brand-blue)',
                  }}
                >
                  <IconRenderer name={option.iconKey} size={30} />
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.02rem', fontWeight: 800 }}>
                  {option.label}
                </span>
                {isSelected && <Heart size={20} color="#D97706" fill="#F4B840" />}
              </button>
            );
          })}
        </div>

        {isDelayMet ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem', marginTop: '0.25rem' }}>
            <Button
              variant="primary"
              size="large"
              onClick={onComplete}
              style={{ minWidth: '280px' }}
            >
              <span>{i18n.t('retention.ready_button')}</span>
              <ArrowRight size={22} />
            </Button>
            <span style={{ fontSize: '0.88rem', color: 'var(--text-dim)' }}>
              Take your time whenever you are ready to recall the steps.
            </span>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-dim)', fontSize: '0.9rem', fontWeight: 600 }}>
            <Sparkles size={18} color="#D97706" />
            <span>Enjoy Savitri’s question — no rush at all.</span>
          </div>
        )}
      </div>
    </div>
  );
};
