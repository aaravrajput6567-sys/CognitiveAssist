import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { createPRNG } from '../../engine/prng.ts';
import { speechService } from '../../services/speechService.ts';
import type { SceneArtKey } from '../../types/story.ts';
import { Button } from '../common/Button.tsx';
import { BeatSceneSvg } from '../svg/StorySvg.tsx';

export interface OrderCardItem {
  beatId: string;
  orderIndex: number;
  sceneKey: SceneArtKey;
  label: string;
}

interface EventOrderStepProps {
  events: readonly OrderCardItem[];
  seed: number;
  onComplete: (chosenOrder: string[], latencyMs: number) => void;
}

/**
 * Interactive Comic-Strip Order Builder (tap scenes in order, Undo + Done).
 */
export const EventOrderStep: React.FC<EventOrderStepProps> = ({
  events,
  seed,
  onComplete,
}) => {
  const shuffled = useMemo(() => {
    const rng = createPRNG(seed + 313);
    const copy = rng.shuffle(events);
    if (copy.length >= 2 && copy.every((e, i) => e.beatId === events[i]?.beatId)) {
      const first = copy[0]!;
      copy[0] = copy[1]!;
      copy[1] = first;
    }
    return copy;
  }, [events, seed]);

  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const shownAtRef = useRef<number>(Date.now());

  useEffect(() => {
    shownAtRef.current = Date.now();
    speechService.speak('Let us build our story comic strip! Tap each scene card in the order it happened.');
  }, []);

  const handleToggleCard = (beatId: string) => {
    if (pickedIds.includes(beatId)) return;
    setPickedIds([...pickedIds, beatId]);
  };

  const handleUndo = () => {
    if (pickedIds.length === 0) return;
    setPickedIds(pickedIds.slice(0, -1));
  };

  const eventMap = new Map(events.map((e) => [e.beatId, e]));
  const allPicked = pickedIds.length === shuffled.length;

  return (
    <div className="sw-card sw-animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
      <div className="sw-pill-tag">
        <span>Build Our Comic Strip</span>
        <span>•</span>
        <span>{pickedIds.length} of {shuffled.length} scenes placed</span>
      </div>

      <h2 style={{ fontSize: '1.45rem', textAlign: 'center' }}>
        Tap each card to arrange your story from start to finish
      </h2>

      {/* Live Comic-Strip Filmstrip Rail */}
      <div className="sw-comic-strip" aria-label="Assembled story order">
        {events.map((_, slotIdx) => {
          const pickedId = pickedIds[slotIdx];
          const pickedEv = pickedId ? eventMap.get(pickedId) : undefined;
          return (
            <div key={slotIdx} className={`sw-comic-slot ${pickedEv ? 'filled' : ''}`}>
              <span
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '999px',
                  background: pickedEv ? 'var(--ca-primary)' : 'var(--bg-surface-elevated)',
                  border: '1.5px solid var(--border-strong)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {slotIdx + 1}
              </span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {pickedEv ? pickedEv.label : `Chapter ${slotIdx + 1}`}
              </span>
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '0.85rem',
          width: '100%',
        }}
      >
        {shuffled.map((ev) => {
          const orderPos = pickedIds.indexOf(ev.beatId);
          const isPicked = orderPos !== -1;

          return (
            <button
              key={ev.beatId}
              type="button"
              onClick={() => handleToggleCard(ev.beatId)}
              disabled={isPicked}
              aria-pressed={isPicked}
              style={{
                minHeight: '155px',
                padding: '0.8rem',
                borderRadius: '16px',
                border: '2.5px solid var(--border-strong)',
                background: isPicked ? 'var(--ca-green-tint)' : 'var(--bg-surface-elevated)',
                boxShadow: isPicked ? 'var(--shadow-subtle)' : 'var(--shadow-button)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.55rem',
                textAlign: 'center',
                color: 'var(--text-main)',
                position: 'relative',
                opacity: isPicked ? 0.72 : 1,
              }}
            >
              {isPicked && (
                <span
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    width: '32px',
                    height: '32px',
                    borderRadius: '999px',
                    background: 'var(--ca-primary)',
                    border: '2px solid #23292D',
                    color: '#23292D',
                    fontWeight: 900,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 5,
                  }}
                >
                  {orderPos + 1}
                </span>
              )}

              <BeatSceneSvg sceneKey={ev.sceneKey} height={95} />
              <span style={{ fontSize: '0.96rem', fontWeight: 700, lineHeight: 1.35 }}>
                {ev.label}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
        <Button
          variant="outline"
          size="large"
          icon={<RotateCcw size={20} />}
          disabled={pickedIds.length === 0}
          onClick={handleUndo}
        >
          Undo Last
        </Button>

        <Button
          variant="primary"
          size="large"
          icon={<Check size={20} />}
          disabled={!allPicked}
          onClick={() => onComplete(pickedIds, Math.max(150, Date.now() - shownAtRef.current))}
        >
          Done Ordering
        </Button>
      </div>
    </div>
  );
};
