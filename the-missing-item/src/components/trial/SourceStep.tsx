import React, { useEffect, useRef, useState } from 'react';
import { speechService } from '../../services/speechService.ts';
import type { Clue } from '../../types/puzzle.ts';
import type { NPCCharacter } from '../../types/world.ts';
import { NpcPortraitSvg, ShapeBadgeSvg } from '../svg/NpcPortraitSvg.tsx';

interface SourceStepProps {
  clues: readonly Clue[];
  npcs: readonly NPCCharacter[];
  onSourceChosen: (params: {
    clue: Clue;
    chosenNpcId: string;
    correct: boolean;
    latencyMs: number;
  }) => void;
  onComplete: (chosenByClueId: Record<string, string>, latencies: number[]) => void;
}

export const SourceStep: React.FC<SourceStepProps> = ({
  clues,
  npcs,
  onSourceChosen,
  onComplete,
}) => {
  const [index, setIndex] = useState(0);
  const [chosenMap, setChosenMap] = useState<Record<string, string>>({});
  const [latencies, setLatencies] = useState<number[]>([]);
  const shownAtRef = useRef<number>(Date.now());

  const currentClue = clues[index];

  useEffect(() => {
    shownAtRef.current = Date.now();
    if (currentClue) {
      speechService.speak(`Who told you: ${currentClue.text}`);
    }
  }, [index, currentClue]);

  if (!currentClue) return null;

  const handleSelectNpc = (npc: NPCCharacter) => {
    const latencyMs = Math.max(100, Date.now() - shownAtRef.current);
    const correct = npc.id === currentClue.npcId;

    onSourceChosen({ clue: currentClue, chosenNpcId: npc.id, correct, latencyMs });

    const updatedMap = { ...chosenMap, [currentClue.id]: npc.id };
    const updatedLatencies = [...latencies, latencyMs];
    setChosenMap(updatedMap);
    setLatencies(updatedLatencies);

    if (index + 1 < clues.length) {
      setIndex(index + 1);
    } else {
      onComplete(updatedMap, updatedLatencies);
    }
  };

  return (
    <div className="tmi-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', alignItems: 'center', textAlign: 'center' }}>
      <div className="tmi-pill-tag">
        <span>Step 2 of 3: Who Said It?</span>
        <span>•</span>
        <span>Clue {index + 1} of {clues.length}</span>
      </div>

      <h2 style={{ fontSize: '1.5rem' }}>Who told you this clue?</h2>

      <div className="tmi-speech-bubble" style={{ maxWidth: '620px', textAlign: 'center' }}>
        <p style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#23292D' }}>
          “{currentClue.text}”
        </p>
      </div>

      <div className="tmi-option-grid" style={{ maxWidth: '760px' }}>
        {npcs.map((npc) => (
          <button
            key={npc.id}
            type="button"
            onClick={() => handleSelectNpc(npc)}
            aria-label={`Choose ${npc.name} (${npc.relation})`}
            style={{
              minHeight: '132px',
              padding: '0.85rem',
              borderRadius: '18px',
              border: '2.5px solid var(--border-strong)',
              background: 'var(--bg-surface-elevated)',
              boxShadow: 'var(--shadow-button)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              color: 'var(--text-main)',
            }}
          >
            <NpcPortraitSvg npc={npc} size={68} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem' }}>
                {npc.name}
              </span>
              <ShapeBadgeSvg shape={npc.shape} color={npc.color} size={18} />
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{npc.relation}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
