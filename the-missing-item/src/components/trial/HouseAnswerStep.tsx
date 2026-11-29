import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react';
import { MESSAGE_SERVICE } from '../../services/messageService.ts';
import { speechService } from '../../services/speechService.ts';
import type { HintLevel } from '../../services/supportRules.ts';
import type { Clue, NpcDialogueTurn } from '../../types/puzzle.ts';
import type { HidingSpot, MissingItemDef, NPCCharacter } from '../../types/world.ts';
import { Button } from '../common/Button.tsx';
import { HouseMapSvg } from '../svg/HouseMapSvg.tsx';
import { ItemIconSvg } from '../svg/ItemIconSvg.tsx';

interface HouseAnswerStepProps {
  item: MissingItemDef;
  spots: readonly HidingSpot[];
  targetSpot: HidingSpot;
  clues: readonly Clue[];
  turns: readonly NpcDialogueTurn[];
  npcs: readonly NPCCharacter[];
  hintLevel: HintLevel;
  onAnswered: (chosenSpot: HidingSpot, latencyMs: number) => void;
  onProceedNext: () => void;
}

export const HouseAnswerStep: React.FC<HouseAnswerStepProps> = ({
  item,
  spots,
  targetSpot,
  clues,
  turns,
  npcs,
  hintLevel,
  onAnswered,
  onProceedNext,
}) => {
  const [selectedSpot, setSelectedSpot] = useState<HidingSpot | null>(null);
  const [revealed, setRevealed] = useState(false);
  const shownAtRef = useRef<number>(Date.now());

  useEffect(() => {
    shownAtRef.current = Date.now();
    speechService.speak(`Where do you think the ${item.label} ${item.pluralVerb}? Tap a spot in the house.`);
  }, [item]);

  // L2 structural narrowing: gently dim obviously excluded rooms
  const dimmedIds = new Set<string>();
  if (hintLevel >= 2 && !revealed) {
    for (const c of clues) {
      if (c.type === 'EXCLUDE' && c.excludedSpotId) {
        dimmedIds.add(c.excludedSpotId);
      }
    }
  }

  const handleSelectSpot = (spot: HidingSpot) => {
    if (revealed) return;
    const latencyMs = Math.max(150, Date.now() - shownAtRef.current);
    setSelectedSpot(spot);
    setRevealed(true);

    const msg = MESSAGE_SERVICE.getEncouragementAfterAnswer(
      spot.id === targetSpot.id,
      targetSpot.name,
      item.label
    );
    speechService.speak(msg);
    onAnswered(spot, latencyMs);
  };

  const speakerMap = new Map(npcs.map((n) => [n.id, n]));

  return (
    <div className="tmi-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
        <div className="tmi-pill-tag">
          <ItemIconSvg iconKey={item.iconKey} size={20} />
          <span>Step 3 of 3: Find the {item.label}</span>
        </div>
      </div>

      <h2 style={{ fontSize: '1.5rem', textAlign: 'center' }}>
        Where do you think the {item.label} {item.pluralVerb}?
      </h2>

      {/* L3 Direct Guidance: Clue Notebook */}
      {hintLevel >= 3 && !revealed && (
        <div className="tmi-support-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, marginBottom: '0.35rem' }}>
            <BookOpen size={18} />
            <span>Clue Notebook (Opened for You)</span>
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {turns
              .filter((t) => !t.isForgetful)
              .flatMap((t) => t.clues)
              .map((clue) => (
                <li key={clue.id} style={{ fontSize: '0.94rem' }}>
                  <strong>{speakerMap.get(clue.npcId)?.name}:</strong> “{clue.text}”
                </li>
              ))}
          </ul>
        </div>
      )}

      <HouseMapSvg
        spots={spots}
        selectedSpotId={selectedSpot?.id ?? null}
        revealedTargetId={revealed ? targetSpot.id : null}
        dimmedSpotIds={dimmedIds}
        onSelectSpot={handleSelectSpot}
        disabled={revealed}
      />

      {revealed && (
        <div
          className="tmi-support-banner"
          style={{
            background: 'var(--ca-green-tint)',
            borderLeftColor: '#15803D',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.85rem',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, fontSize: '1.08rem' }}>
            <Sparkles size={20} color="#15803D" />
            <span>
              {MESSAGE_SERVICE.getEncouragementAfterAnswer(
                selectedSpot?.id === targetSpot.id,
                targetSpot.name,
                item.label
              )}
            </span>
          </div>

          <Button variant="primary" size="large" onClick={onProceedNext} style={{ minWidth: '240px' }}>
            <span>Continue</span>
            <ArrowRight size={20} />
          </Button>
        </div>
      )}
    </div>
  );
};
