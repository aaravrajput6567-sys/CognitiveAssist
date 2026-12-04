import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle, Sparkles, Coffee } from 'lucide-react';
import {
  calculateCompositeQualityQ,
  calculateFinalAnswerA,
  calculatePhi,
  calculateRecognitionMetrics,
  calculateSourceAccuracyS,
  calculateTrialScore,
} from '../../engine/scoring.ts';
import { estimateEmotionState } from '../../services/emotionDetector.ts';
import { MESSAGE_SERVICE } from '../../services/messageService.ts';
import { speechService } from '../../services/speechService.ts';
import { storageService } from '../../services/storageService.ts';
import { evaluateHintEscalation, type HintLevel } from '../../services/supportRules.ts';
import type { EmotionState } from '../../types/emotion.ts';
import type { MysteryPuzzle, NpcDialogueTurn } from '../../types/puzzle.ts';
import type { HidingSpot } from '../../types/world.ts';
import { Button } from '../common/Button.tsx';
import { EncodingPhase } from './EncodingPhase.tsx';
import { HouseAnswerStep } from './HouseAnswerStep.tsx';
import { RecognitionStep } from './RecognitionStep.tsx';
import { RetentionPhase } from './RetentionPhase.tsx';
import { SourceStep } from './SourceStep.tsx';

export interface CompletedMysteryMetrics {
  trial_id: number;
  A: number;
  C: number;
  S: number;
  q_i: number;
  s_i: number;
  n_err_i: number;
  intrusion_rate: number;
  hint_level: HintLevel;
  emotion_state: EmotionState;
  supportTriggered: boolean;
}

type MysteryPhase = 'encoding' | 'retention' | 'recognition' | 'source' | 'house';

interface TrialContainerProps {
  sessionId: string;
  trialIndex: number;
  totalTrials: number;
  puzzle: MysteryPuzzle;
  lambdaRef: number;
  sigmaRef: number;
  recentTrialScores: readonly number[];
  sessionStartTime: number;
  onTrialComplete: (metrics: CompletedMysteryMetrics) => void;
  onFinishEarly: () => void;
  onOfferEasierMystery: () => void;
}

export const TrialContainer: React.FC<TrialContainerProps> = ({
  sessionId,
  trialIndex,
  totalTrials,
  puzzle,
  lambdaRef,
  sigmaRef,
  recentTrialScores,
  sessionStartTime,
  onTrialComplete,
  onFinishEarly,
  onOfferEasierMystery,
}) => {
  const [phase, setPhase] = useState<MysteryPhase>('encoding');
  const [hintLevel, setHintLevel] = useState<HintLevel>(0);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [emotionState, setEmotionState] = useState<EmotionState>('calm');
  const [supportTriggered, setSupportTriggered] = useState(false);

  const [recognitionMetrics, setRecognitionMetrics] = useState<{
    C: number;
    n_err_i: number;
    intrusionRate: number;
    latencies: number[];
  }>({ C: 1, n_err_i: 0, intrusionRate: 0, latencies: [] });

  const [sourceMetrics, setSourceMetrics] = useState<{
    S: number;
    latencies: number[];
  }>({ S: 1, latencies: [] });

  const [pendingFinalMetrics, setPendingFinalMetrics] = useState<CompletedMysteryMetrics | null>(null);
  const loggedCluesRef = useRef<Set<string>>(new Set());

  // Reset phase state whenever a new mystery puzzle starts
  useEffect(() => {
    setPhase('encoding');
    setHintLevel(0);
    setHintMessage(null);
    setSupportTriggered(false);
    setPendingFinalMetrics(null);
    loggedCluesRef.current.clear();
  }, [puzzle.seed, trialIndex]);

  // Automatic hint escalation check after 2 consecutive low trials upon entering retrieval
  useEffect(() => {
    if (phase !== 'house') return;

    const decision = evaluateHintEscalation({
      currentHintLevel: hintLevel,
      recentTrialScores,
      latencyMs: lambdaRef,
      lambdaRef,
      sigmaRef,
    });

    if (decision.shouldEscalate) {
      escalateHint(decision.nextLevel);
    }
  }, [phase]);

  const escalateHint = (level: HintLevel) => {
    if (level === 0) return;
    setHintLevel(level);
    setSupportTriggered(true);
    const msg = MESSAGE_SERVICE.getTieredHintMessage({
      level,
      clues: puzzle.clues,
      turns: puzzle.dialogueTurns,
      npcs: puzzle.npcs,
    });
    setHintMessage(msg);
    speechService.speak(msg);
  };

  const handleManualHint = () => {
    const decision = evaluateHintEscalation({
      currentHintLevel: hintLevel,
      recentTrialScores,
      latencyMs: lambdaRef,
      lambdaRef,
      sigmaRef,
      manualRequest: true,
    });
    if (decision.shouldEscalate) {
      escalateHint(decision.nextLevel);
    }
  };

  const handleClueHeard = (turn: NpcDialogueTurn) => {
    for (const clue of turn.clues) {
      if (loggedCluesRef.current.has(clue.id)) continue;
      loggedCluesRef.current.add(clue.id);
      void storageService.logEvent({
        type: 'CLUE_EVENT',
        session_id: sessionId,
        trial_id: trialIndex + 1,
        npc_id: turn.npc.id,
        clue_id: clue.id,
        clue_type: clue.type,
        timestamp: Date.now(),
      });
    }
  };

  const checkLatencyAndEmotion = (latencyMs: number) => {
    const elapsedSeconds = Math.round((Date.now() - sessionStartTime) / 1000);
    const emotion = estimateEmotionState({
      recentScores: recentTrialScores,
      lastLatencyMs: latencyMs,
      lambdaRef,
      sigmaRef,
      elapsedSeconds,
    });
    setEmotionState(emotion.state);

    if (emotion.state === 'anxious' || emotion.state === 'frustrated') {
      const decision = evaluateHintEscalation({
        currentHintLevel: hintLevel,
        recentTrialScores,
        latencyMs,
        lambdaRef,
        sigmaRef,
      });
      if (decision.shouldEscalate) {
        escalateHint(decision.nextLevel);
      }
    }
  };

  const handleHouseAnswered = (chosenSpot: HidingSpot, finalLatencyMs: number) => {
    const A = calculateFinalAnswerA(chosenSpot.id, puzzle.targetSpot.id);
    const C = recognitionMetrics.C;
    const S = sourceMetrics.S;
    const q_i = calculateCompositeQualityQ(A, C, S);

    const allLatencies = [
      ...recognitionMetrics.latencies,
      ...sourceMetrics.latencies,
      finalLatencyMs,
    ].sort((a, b) => a - b);

    const medianLatency =
      allLatencies.length > 0
        ? allLatencies[Math.floor(allLatencies.length / 2)]!
        : lambdaRef;

    const phi = calculatePhi(medianLatency, lambdaRef);
    const s_i = calculateTrialScore(q_i, phi, recognitionMetrics.n_err_i, hintLevel);

    const elapsedSeconds = Math.round((Date.now() - sessionStartTime) / 1000);
    const emotion = estimateEmotionState({
      recentScores: [...recentTrialScores, s_i],
      lastLatencyMs: medianLatency,
      lambdaRef,
      sigmaRef,
      elapsedSeconds,
    });
    setEmotionState(emotion.state);

    void storageService.logEvent({
      type: 'TRIAL_EVENT',
      session_id: sessionId,
      trial_id: trialIndex + 1,
      A,
      C: Number(C.toFixed(4)),
      S: Number(S.toFixed(4)),
      q: Number(q_i.toFixed(4)),
      s_i: Number(s_i.toFixed(4)),
      n_intrusions: recognitionMetrics.n_err_i,
      intrusion_rate: Number(recognitionMetrics.intrusionRate.toFixed(4)),
      latency_ms: Math.round(medianLatency),
      hint_level: hintLevel,
      delta: Number(puzzle.delta.toFixed(4)),
      emotion_state: emotion.state,
      timestamp: Date.now(),
    });

    setPendingFinalMetrics({
      trial_id: trialIndex + 1,
      A,
      C,
      S,
      q_i,
      s_i,
      n_err_i: recognitionMetrics.n_err_i,
      intrusion_rate: recognitionMetrics.intrusionRate,
      hint_level: hintLevel,
      emotion_state: emotion.state,
      supportTriggered: supportTriggered || emotion.state === 'anxious' || emotion.state === 'frustrated',
    });
  };

  const isRetrieval = phase === 'recognition' || phase === 'source' || phase === 'house';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', width: '100%' }}>
      {/* Clean Progress Bar */}
      <div className="tmi-progress-bar">
        <span className="tmi-pixel-heading" style={{ fontSize: '0.9rem', fontWeight: 700 }}>
          QUEST {trialIndex + 1} / {totalTrials}
        </span>

        <div className="tmi-phase-pills" aria-label="Mystery phases">
          <span className={`tmi-phase-pill ${phase === 'encoding' ? 'active' : 'done'}`}>
            1. Listen
          </span>
          <span
            className={`tmi-phase-pill ${
              phase === 'retention' ? 'active' : isRetrieval ? 'done' : ''
            }`}
          >
            2. Breather
          </span>
          <span className={`tmi-phase-pill ${isRetrieval ? 'active' : ''}`}>
            3. Solve
          </span>
        </div>

        {isRetrieval && (
          <Button
            variant="outline"
            icon={<HelpCircle size={18} />}
            disabled={hintLevel >= 3 || Boolean(pendingFinalMetrics)}
            onClick={handleManualHint}
            style={{ minHeight: '42px', padding: '0.35rem 0.85rem', fontSize: '0.88rem' }}
          >
            {hintLevel === 0 ? 'Need a Hint?' : `Hint L${hintLevel}/3`}
          </Button>
        )}
      </div>

      {/* Tiered Supportive Hint Banner */}
      {hintMessage && (
        <div className="tmi-support-banner" role="status" aria-live="polite">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, marginBottom: '0.2rem' }}>
            <Sparkles size={18} color="#D97706" />
            <span>Helpful Clue (Level {hintLevel})</span>
          </div>
          <p style={{ margin: 0, fontSize: '0.96rem', color: 'var(--text-muted)' }}>{hintMessage}</p>
        </div>
      )}

      {/* Emotion Support Interventions */}
      {(emotionState === 'anxious' || emotionState === 'frustrated' || emotionState === 'fatigued') && (
        <div
          className="tmi-support-banner"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
            <Coffee size={20} color="#D97706" />
            <span style={{ fontSize: '0.94rem', fontWeight: 600 }}>
              {MESSAGE_SERVICE.getEmotionSupportMessage(emotionState)}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {emotionState !== 'fatigued' && trialIndex + 1 < totalTrials && (
              <Button
                variant="outline"
                onClick={onOfferEasierMystery}
                style={{ minHeight: '42px', padding: '0.35rem 0.85rem', fontSize: '0.86rem' }}
              >
                Try an Easier Mystery
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={onFinishEarly}
              style={{ minHeight: '42px', padding: '0.35rem 0.85rem', fontSize: '0.86rem' }}
            >
              Finish Session
            </Button>
          </div>
        </div>
      )}

      {phase === 'encoding' && (
        <EncodingPhase
          item={puzzle.item}
          turns={puzzle.dialogueTurns}
          onClueHeard={handleClueHeard}
          onComplete={() => setPhase('retention')}
        />
      )}

      {phase === 'retention' && (
        <RetentionPhase
          delta={puzzle.delta}
          seed={puzzle.seed}
          onComplete={() => setPhase('recognition')}
        />
      )}

      {phase === 'recognition' && (
        <RecognitionStep
          statements={puzzle.recognitionStatements}
          onStatementResponded={({ statement, response, correct, latencyMs }) => {
            checkLatencyAndEmotion(latencyMs);
            void storageService.logEvent({
              type: 'RECOGNITION_EVENT',
              session_id: sessionId,
              trial_id: trialIndex + 1,
              statement_id: statement.id,
              is_foil: statement.isFoil,
              response,
              correct,
              latency_ms: latencyMs,
              timestamp: Date.now(),
            });
          }}
          onComplete={(responses, latencies) => {
            const metrics = calculateRecognitionMetrics(puzzle.recognitionStatements, responses);
            setRecognitionMetrics({ ...metrics, latencies });
            setPhase('source');
          }}
        />
      )}

      {phase === 'source' && (
        <SourceStep
          clues={puzzle.clues}
          npcs={puzzle.npcs}
          onSourceChosen={({ clue, chosenNpcId, correct, latencyMs }) => {
            checkLatencyAndEmotion(latencyMs);
            void storageService.logEvent({
              type: 'SOURCE_EVENT',
              session_id: sessionId,
              trial_id: trialIndex + 1,
              clue_id: clue.id,
              chosen_npc: chosenNpcId,
              correct,
              latency_ms: latencyMs,
              timestamp: Date.now(),
            });
          }}
          onComplete={(chosenMap, latencies) => {
            const S = calculateSourceAccuracyS(puzzle.clues, chosenMap);
            setSourceMetrics({ S, latencies });
            setPhase('house');
          }}
        />
      )}

      {phase === 'house' && (
        <HouseAnswerStep
          item={puzzle.item}
          spots={puzzle.spots}
          targetSpot={puzzle.targetSpot}
          clues={puzzle.clues}
          turns={puzzle.dialogueTurns}
          npcs={puzzle.npcs}
          hintLevel={hintLevel}
          onAnswered={handleHouseAnswered}
          onProceedNext={() => {
            if (pendingFinalMetrics) {
              onTrialComplete(pendingFinalMetrics);
            }
          }}
        />
      )}
    </div>
  );
};
