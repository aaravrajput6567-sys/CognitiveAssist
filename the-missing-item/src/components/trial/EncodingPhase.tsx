import React, { useEffect, useState } from 'react';
import { ArrowRight, Volume2, AlertTriangle } from 'lucide-react';
import { DIFFICULTY_CONFIG } from '../../config/difficultyConfig.ts';
import { speechService } from '../../services/speechService.ts';
import type { NpcDialogueTurn } from '../../types/puzzle.ts';
import type { MissingItemDef } from '../../types/world.ts';
import { Button } from '../common/Button.tsx';
import { ItemIconSvg } from '../svg/ItemIconSvg.tsx';
import { NpcPortraitSvg, ShapeBadgeSvg } from '../svg/NpcPortraitSvg.tsx';

interface EncodingPhaseProps {
  item: MissingItemDef;
  turns: readonly NpcDialogueTurn[];
  onClueHeard: (turn: NpcDialogueTurn) => void;
  onComplete: () => void;
}

export const EncodingPhase: React.FC<EncodingPhaseProps> = ({
  item,
  turns,
  onClueHeard,
  onComplete,
}) => {
  const [turnIdx, setTurnIdx] = useState(0);
  const [canAdvance, setCanAdvance] = useState(false);

  const currentTurn = turns[turnIdx];

  useEffect(() => {
    if (!currentTurn) return;
    onClueHeard(currentTurn);

    const speechText = currentTurn.spokenLines.join(' ');
    speechService.speak(speechText, {
      pitch: currentTurn.npc.voicePitch,
      rate: currentTurn.npc.voiceRate,
      npcIndex: turnIdx,
      speakerLabel: currentTurn.npc.name,
    });

    // Never auto-advance; enforce >= 4s minimum reading window before Next enables
    setCanAdvance(false);
    const timer = window.setTimeout(() => {
      setCanAdvance(true);
    }, DIFFICULTY_CONFIG.MIN_ENCODING_WAIT_MS);

    return () => window.clearTimeout(timer);
  }, [turnIdx]);

  if (!currentTurn) return null;

  const handleNext = () => {
    if (!canAdvance) return;
    if (turnIdx + 1 < turns.length) {
      setTurnIdx(turnIdx + 1);
    } else {
      onComplete();
    }
  };

  const handleReplayAudio = () => {
    speechService.speak(currentTurn.spokenLines.join(' '), {
      pitch: currentTurn.npc.voicePitch,
      rate: currentTurn.npc.voiceRate,
      npcIndex: turnIdx,
      speakerLabel: currentTurn.npc.name,
    });
  };

  return (
    <div className="tmi-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
        <div className="tmi-pill-tag">
          <ItemIconSvg iconKey={item.iconKey} size={20} />
          <span>Looking for the {item.label}</span>
        </div>
        <span style={{ fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Speaker {turnIdx + 1} of {turns.length}
        </span>
      </div>

      {/* NPC Portrait & Badge Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <NpcPortraitSvg npc={currentTurn.npc} size={86} />
        <div style={{ flex: 1, minWidth: '180px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1.5rem' }}>{currentTurn.npc.name}</h2>
            <ShapeBadgeSvg shape={currentTurn.npc.shape} color={currentTurn.npc.color} size={20} />
            {currentTurn.isForgetful && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.2rem 0.65rem',
                  borderRadius: '999px',
                  background: '#FEF3C7',
                  border: '2px solid #D97706',
                  color: '#92400E',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                }}
              >
                <AlertTriangle size={14} />
                <span>Often mixed up</span>
              </span>
            )}
          </div>
          <p style={{ margin: '0.15rem 0 0', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            {currentTurn.npc.relation}
          </p>
        </div>

        <Button
          variant="outline"
          icon={<Volume2 size={20} />}
          onClick={handleReplayAudio}
          aria-label={`Read ${currentTurn.npc.name}'s message aloud`}
        >
          Listen Again
        </Button>
      </div>

      {/* Speech Bubble */}
      <div className="tmi-speech-bubble">
        {currentTurn.spokenLines.map((line, i) => (
          <p
            key={i}
            style={{
              margin: i === 0 ? 0 : '0.6rem 0 0',
              fontSize: '1.15rem',
              fontWeight: 600,
              color: '#23292D',
              lineHeight: 1.5,
            }}
          >
            “{line}”
          </p>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <span style={{ fontSize: '0.88rem', color: 'var(--text-dim)' }}>
          {canAdvance
            ? 'Tap Next whenever you are ready.'
            : 'Take a moment to read or listen carefully…'}
        </span>

        <Button
          variant="primary"
          size="large"
          disabled={!canAdvance}
          onClick={handleNext}
          style={{ minWidth: '210px' }}
        >
          <span>{turnIdx + 1 < turns.length ? 'Next Speaker' : 'Continue'}</span>
          <ArrowRight size={20} />
        </Button>
      </div>
    </div>
  );
};
