import React, { useEffect, useState } from 'react';
import { ArrowRight, Volume2, AlertTriangle } from 'lucide-react';
import { DIFFICULTY_CONFIG } from '../../config/difficultyConfig.ts';
import { speechService } from '../../services/speechService.ts';
import type { NpcDialogueTurn } from '../../types/puzzle.ts';
import type { MissingItemDef } from '../../types/world.ts';
import { Button } from '../common/Button.tsx';
import { ItemIconSvg } from '../svg/ItemIconSvg.tsx';
import { NpcSpriteSvg, PlayerSpriteSvg, ShapeBadgeSvg } from '../svg/NpcPortraitSvg.tsx';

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
  const [walkState, setWalkState] = useState<'entering' | 'arrived'>('entering');
  const [stepFrame, setStepFrame] = useState<0 | 1>(0);
  const [bubbleOpen, setBubbleOpen] = useState(false);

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

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let stepInterval: number | undefined;
    let arriveTimer: number | undefined;
    let startMoveFrame: number | undefined;

    if (prefersReducedMotion) {
      setWalkState('arrived');
      setStepFrame(0);
      setBubbleOpen(true);
    } else {
      setWalkState('entering');
      setStepFrame(1);
      setBubbleOpen(false);

      // Start stepping in cleanly on next frame so CSS transition triggers
      startMoveFrame = window.requestAnimationFrame(() => {
        setWalkState('arrived');
      });

      stepInterval = window.setInterval(() => {
        setStepFrame((prev) => (prev === 0 ? 1 : 0));
      }, 170);

      arriveTimer = window.setTimeout(() => {
        if (stepInterval !== undefined) window.clearInterval(stepInterval);
        setStepFrame(0);
        setBubbleOpen(true);
      }, 740);
    }

    // Never auto-advance; enforce >= 4s minimum reading window before Next enables
    setCanAdvance(false);
    const timer = window.setTimeout(() => {
      setCanAdvance(true);
    }, DIFFICULTY_CONFIG.MIN_ENCODING_WAIT_MS);

    return () => {
      window.clearTimeout(timer);
      if (startMoveFrame !== undefined) window.cancelAnimationFrame(startMoveFrame);
      if (stepInterval !== undefined) window.clearInterval(stepInterval);
      if (arriveTimer !== undefined) window.clearTimeout(arriveTimer);
    };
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
    <div className="tmi-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
        <div className="tmi-pill-tag">
          <ItemIconSvg iconKey={item.iconKey} size={20} />
          <span>Looking for the {item.label}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <span className="tmi-pixel-heading" style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            SPEAKER {turnIdx + 1}/{turns.length}
          </span>
          <Button
            variant="outline"
            icon={<Volume2 size={18} />}
            onClick={handleReplayAudio}
            aria-label={`Read ${currentTurn.npc.name}'s message aloud`}
            style={{ minHeight: '46px', padding: '0.4rem 0.9rem', fontSize: '0.9rem' }}
          >
            Listen Again
          </Button>
        </div>
      </div>

      {/* 90s 2D Room Stage: Character Walks Up & Pops Dialogue Overhead */}
      <div className="tmi-game-stage">
        {/* Crisp-Edge 16-Bit Room Backdrop SVG */}
        <svg
          className="tmi-stage-backdrop"
          viewBox="0 0 800 360"
          preserveAspectRatio="xMidYMax slice"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <defs>
            <pattern id="tmi-stage-wood" width="48" height="18" patternUnits="userSpaceOnUse">
              <rect width="48" height="18" fill="#E8C798" />
              <rect x="0" y="0" width="48" height="2" fill="#CFA46D" />
              <rect x="0" y="9" width="48" height="1" fill="#D9B17C" />
              <rect x="24" y="0" width="2" height="9" fill="#CFA46D" />
              <rect x="8" y="9" width="2" height="9" fill="#CFA46D" />
            </pattern>
          </defs>

          {/* Back Wall */}
          <rect x="0" y="0" width="800" height="215" fill="#FCECD2" />
          <rect x="0" y="205" width="800" height="12" fill="#9A6B3F" />

          {/* Pixel Picture Window on Left Wall */}
          <rect x="52" y="34" width="110" height="84" fill="#1F262B" />
          <rect x="58" y="40" width="98" height="72" fill="#BAE6FD" />
          <rect x="58" y="90" width="98" height="22" fill="#77C36A" />
          <rect x="105" y="40" width="4" height="72" fill="#1F262B" />
          <rect x="58" y="74" width="98" height="4" fill="#1F262B" />

          {/* Open Doorway on Right Wall where Neighbours Enter */}
          <rect x="665" y="42" width="88" height="175" fill="#78350F" />
          <rect x="673" y="50" width="72" height="167" fill="#3B2314" />
          <rect x="673" y="198" width="72" height="19" fill="#A16207" />

          {/* Wooden Plank Floor */}
          <rect x="0" y="217" width="800" height="143" fill="url(#tmi-stage-wood)" />

          {/* Cozy Woven Center Carpet */}
          <rect x="135" y="246" width="510" height="92" fill="#B45309" />
          <rect x="145" y="254" width="490" height="76" fill="#D97706" />
          <rect x="155" y="262" width="470" height="60" fill="#FEF3C7" />

          {/* Small Pixel Potted Plant by Window */}
          <rect x="44" y="176" width="24" height="22" fill="#22C55E" />
          <rect x="48" y="198" width="16" height="16" fill="#B45309" />
        </svg>

        <div className="tmi-stage-content">
          {/* Pop-Up Dialogue Box Right Above the Speaking Character's Head */}
          <div className="tmi-head-bubble-row">
            {bubbleOpen ? (
              <div key={turnIdx} className="tmi-head-bubble" role="region" aria-label={`${currentTurn.npc.name} speaking`}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.45rem',
                    marginBottom: '0.55rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <span className="tmi-dialogue-tag" style={{ marginBottom: 0 }}>
                      ▶ {currentTurn.npc.name.toUpperCase()}
                    </span>
                    <ShapeBadgeSvg shape={currentTurn.npc.shape} color={currentTurn.npc.color} size={18} />
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                      {currentTurn.npc.relation}
                    </span>
                  </div>

                  {currentTurn.isForgetful && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        padding: '0.18rem 0.55rem',
                        borderRadius: '4px',
                        background: '#FEF3C7',
                        border: '2px solid #D97706',
                        color: '#92400E',
                        fontSize: '0.76rem',
                        fontWeight: 800,
                      }}
                    >
                      <AlertTriangle size={13} />
                      <span>Often mixed up</span>
                    </span>
                  )}
                </div>

                {currentTurn.spokenLines.map((line, i) => (
                  <p
                    key={i}
                    style={{
                      margin: i === 0 ? 0 : '0.5rem 0 0',
                      fontSize: '1.16rem',
                      fontWeight: 700,
                      color: '#1F262B',
                      lineHeight: 1.5,
                    }}
                  >
                    “{line}”
                  </p>
                ))}
              </div>
            ) : (
              <div className="tmi-walking-placeholder">
                {currentTurn.npc.name} is coming over to chat…
              </div>
            )}
          </div>

          {/* Ground Plane: Player Sprite ("YOU") on Left & Walking NPC Sprite on Right */}
          <div className="tmi-actor-floor">
            <div className="tmi-actor-slot">
              <PlayerSpriteSvg size={72} />
              <span className="tmi-sprite-nameplate">YOU</span>
            </div>

            <div className={`tmi-actor-slot tmi-npc-walker ${walkState === 'entering' ? 'is-entering' : 'is-arrived'}`}>
              <NpcSpriteSvg npc={currentTurn.npc} size={74} stepFrame={stepFrame} />
              <span className="tmi-sprite-nameplate" style={{ background: currentTurn.npc.badgeBg }}>
                <ShapeBadgeSvg shape={currentTurn.npc.shape} color={currentTurn.npc.color} size={14} />
                <span>{currentTurn.npc.name}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-dim)', fontWeight: 600 }}>
          {canAdvance
            ? 'Tap Next whenever you are ready.'
            : 'Take a moment to read or listen carefully…'}
        </span>

        <Button
          variant="primary"
          size="large"
          disabled={!canAdvance}
          onClick={handleNext}
          style={{ minWidth: '220px' }}
        >
          <span className="tmi-pixel-heading">
            {turnIdx + 1 < turns.length ? 'Next Speaker ▼' : 'Continue ▼'}
          </span>
          <ArrowRight size={20} />
        </Button>
      </div>
    </div>
  );
};
