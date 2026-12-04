import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Coffee, Flower2, Sun, Music, Leaf, BookOpen } from 'lucide-react';
import { RETENTION_PAIR_THEMES } from '../../config/chatterTemplates.ts';
import { DIFFICULTY_CONFIG } from '../../config/difficultyConfig.ts';
import { createPRNG } from '../../engine/prng.ts';
import { speechService } from '../../services/speechService.ts';
import { Button } from '../common/Button.tsx';

interface RetentionPhaseProps {
  delta: number;
  seed: number;
  onComplete: () => void;
}

interface PairCard {
  uid: string;
  pairId: string;
  label: string;
  iconKey: string;
  color: string;
  matched: boolean;
}

function renderCardIcon(iconKey: string, color: string) {
  switch (iconKey) {
    case 'Coffee':
      return <Coffee size={32} color={color} />;
    case 'Flower2':
      return <Flower2 size={32} color={color} />;
    case 'Sun':
      return <Sun size={32} color={color} />;
    case 'Music':
      return <Music size={32} color={color} />;
    case 'Leaf':
      return <Leaf size={32} color={color} />;
    default:
      return <BookOpen size={32} color={color} />;
  }
}

export const RetentionPhase: React.FC<RetentionPhaseProps> = ({
  delta,
  seed,
  onComplete,
}) => {
  const [cards, setCards] = useState<PairCard[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [delayMet, setDelayMet] = useState(false);

  const delaySeconds = DIFFICULTY_CONFIG.getRetentionDelaySeconds(delta);

  useEffect(() => {
    const rng = createPRNG(seed + 999);
    const chosen = rng.shuffle(RETENTION_PAIR_THEMES).slice(0, 3);
    const deck: PairCard[] = rng.shuffle([
      ...chosen.map((t, i) => ({ ...t, uid: `${t.id}_a_${i}`, pairId: t.id, matched: false })),
      ...chosen.map((t, i) => ({ ...t, uid: `${t.id}_b_${i}`, pairId: t.id, matched: false })),
    ]);
    setCards(deck);
    setSelectedIndices([]);
    setDelayMet(false);

    speechService.speak('Let us enjoy a quick matching-pairs breather before solving the mystery.');

    // Hidden retention delay — NO visible timer
    const timer = window.setTimeout(() => {
      setDelayMet(true);
    }, delaySeconds * 1000);

    return () => window.clearTimeout(timer);
  }, [seed, delaySeconds]);

  const handleCardTap = (idx: number) => {
    const clicked = cards[idx];
    if (!clicked || clicked.matched) return;
    if (selectedIndices.includes(idx) || selectedIndices.length >= 2) return;

    const nextSelected = [...selectedIndices, idx];
    setSelectedIndices(nextSelected);

    if (nextSelected.length === 2) {
      const first = cards[nextSelected[0]!]!;
      const second = cards[nextSelected[1]!]!;

      if (first.pairId === second.pairId) {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === nextSelected[0] || i === nextSelected[1] ? { ...c, matched: true } : c
            )
          );
          setSelectedIndices([]);
        }, 300);
      } else {
        window.setTimeout(() => {
          setSelectedIndices([]);
        }, 650);
      }
    }
  };

  const allMatched = cards.length > 0 && cards.every((c) => c.matched);

  return (
    <div className="tmi-card tmi-hero-card">
      <div className="tmi-pill-tag" style={{ background: 'var(--ca-green-tint)' }}>
        <span>🌿</span>
        <span>Peaceful Matching Breather</span>
      </div>

      <h2 style={{ fontSize: '1.55rem' }}>Find the Matching Pairs</h2>
      <p style={{ margin: 0, color: 'var(--text-muted)', maxWidth: '520px' }}>
        Tap any two cards that belong together. There is no timer — relax and take your time.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(110px, 160px))',
          gap: '0.85rem',
          justifyContent: 'center',
          width: '100%',
        }}
      >
        {cards.map((card, idx) => {
          const isOpen = card.matched || selectedIndices.includes(idx);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardTap(idx)}
              aria-label={isOpen ? card.label : `Card ${idx + 1}`}
              className="tmi-retro-tile"
              style={{
                minHeight: '112px',
                background: card.matched
                  ? 'var(--ca-green-tint)'
                  : isOpen
                  ? 'var(--ca-yellow-tint)'
                  : 'repeating-linear-gradient(45deg, var(--bg-surface-elevated), var(--bg-surface-elevated) 8px, var(--bg-bevel-inner) 8px, var(--bg-bevel-inner) 16px)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
                padding: '0.6rem',
                color: 'var(--text-main)',
              }}
            >
              {isOpen ? (
                <>
                  {renderCardIcon(card.iconKey, card.color)}
                  <span style={{ fontSize: '0.82rem', fontWeight: 800 }}>{card.label}</span>
                  {card.matched && <CheckCircle2 size={16} color="#15803D" />}
                </>
              ) : (
                <span className="tmi-pixel-heading" style={{ fontSize: '1.4rem', color: 'var(--text-main)', background: 'var(--bg-surface)', padding: '0.15rem 0.55rem', border: '2px solid var(--border-strong)', borderRadius: '4px' }}>
                  ?
                </span>
              )}
            </button>
          );
        })}
      </div>

      {delayMet ? (
        <Button variant="primary" size="large" onClick={onComplete} style={{ minWidth: '260px' }}>
          <span>Ready to Solve the Mystery</span>
          <ArrowRight size={20} />
        </Button>
      ) : (
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-dim)' }}>
          {allMatched
            ? 'Lovely matching! Getting the house clues ready for you…'
            : 'Take your time matching the cards above.'}
        </p>
      )}
    </div>
  );
};
