import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Coffee, Flower2, Leaf, Music, Sun } from 'lucide-react';
import { DIFFICULTY_CONFIG } from '../../config/difficultyConfig.ts';
import { RETENTION_PAIR_THEMES } from '../../config/retentionDistractors.ts';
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
    case 'Tea':
      return <Coffee size={32} color={color} />;
    case 'Flower':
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

function dealDeck(seed: number, roundNum: number): PairCard[] {
  const rng = createPRNG(seed + 777 + roundNum * 131);
  const chosen = rng.shuffle(RETENTION_PAIR_THEMES).slice(0, 3);
  return rng.shuffle([
    ...chosen.map((t, i) => ({ ...t, uid: `r${roundNum}_${t.id}_a_${i}`, pairId: t.id, matched: false })),
    ...chosen.map((t, i) => ({ ...t, uid: `r${roundNum}_${t.id}_b_${i}`, pairId: t.id, matched: false })),
  ]);
}

export const RetentionPhase: React.FC<RetentionPhaseProps> = ({
  delta,
  seed,
  onComplete,
}) => {
  const [round, setRound] = useState(1);
  const [cards, setCards] = useState<PairCard[]>(() => dealDeck(seed, 1));
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [delayMet, setDelayMet] = useState(false);

  const delaySeconds = DIFFICULTY_CONFIG.getRetentionDelaySeconds(delta);

  useEffect(() => {
    setRound(1);
    setCards(dealDeck(seed, 1));
    setSelectedIndices([]);
    setDelayMet(false);

    speechService.speak('Let us play a gentle matching-pairs card game while we take a cozy breather.');

    // Hidden retention delay — zero visible timer
    const timer = window.setTimeout(() => {
      setDelayMet(true);
    }, delaySeconds * 1000);

    return () => window.clearTimeout(timer);
  }, [seed, delaySeconds]);

  const allMatched = cards.length > 0 && cards.every((c) => c.matched);

  // Deal a fresh cozy bonus round if finished before hidden delay completes so you never wait idly
  useEffect(() => {
    if (!allMatched || delayMet) return;
    const t = window.setTimeout(() => {
      const nextRound = round + 1;
      setRound(nextRound);
      setCards(dealDeck(seed, nextRound));
      setSelectedIndices([]);
    }, 950);
    return () => window.clearTimeout(t);
  }, [allMatched, delayMet, round, seed]);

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
        }, 260);
      } else {
        window.setTimeout(() => {
          setSelectedIndices([]);
        }, 580);
      }
    }
  };

  return (
    <div className="sw-card sw-hero-card sw-animate-pop">
      <div className="sw-pill-tag" style={{ background: 'var(--ca-green-tint)' }}>
        <span>🌿</span>
        <span>Cozy Card Breather • Set {round}</span>
      </div>

      <h2 style={{ fontSize: '1.55rem' }}>Find the Matching Pairs</h2>
      <p style={{ margin: 0, color: 'var(--text-muted)', maxWidth: '520px' }}>
        Flip any two cards that match. Enjoy playing at your own relaxed pace!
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
              style={{
                minHeight: '110px',
                borderRadius: '16px',
                border: '2.5px solid var(--border-strong)',
                background: card.matched
                  ? 'var(--ca-green-tint)'
                  : isOpen
                  ? 'var(--ca-yellow-tint)'
                  : 'var(--bg-surface-elevated)',
                boxShadow: 'var(--shadow-subtle)',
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
                  <span style={{ fontSize: '0.84rem', fontWeight: 800 }}>{card.label}</span>
                  {card.matched && <CheckCircle2 size={16} color="#15803D" />}
                </>
              ) : (
                <span style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--text-dim)' }}>?</span>
              )}
            </button>
          );
        })}
      </div>

      {delayMet ? (
        <Button variant="primary" size="large" onClick={onComplete} style={{ minWidth: '270px' }}>
          <span>A Few Questions About Our Story</span>
          <ArrowRight size={20} />
        </Button>
      ) : (
        <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-dim)' }}>
          {allMatched
            ? 'Lovely match! Dealing another quick cozy set…'
            : 'Take your time matching the cards above.'}
        </p>
      )}
    </div>
  );
};
