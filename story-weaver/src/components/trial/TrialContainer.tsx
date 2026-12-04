import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Coffee, HelpCircle, Sparkles } from 'lucide-react';
import {
  calculateCompositeQualityQ,
  calculateMedian,
  calculateOrderAccuracyO,
  calculatePhi,
  calculateRecognitionAccuracyD,
  calculateTrialScore,
} from '../../engine/scoring.ts';
import { applyPatientChoiceToStory } from '../../engine/storyGenerator.ts';
import { estimateEmotionState } from '../../services/emotionDetector.ts';
import { MESSAGE_SERVICE } from '../../services/messageService.ts';
import type { RealisationOutcome } from '../../services/realisationAdapter.ts';
import { speechService } from '../../services/speechService.ts';
import { storageService } from '../../services/storageService.ts';
import { evaluateHintEscalation } from '../../services/supportRules.ts';
import type { EmotionState } from '../../types/emotion.ts';
import type { HintLevel, StoredRecallPrompt } from '../../types/session.ts';
import type { FactType, InstantiatedStory } from '../../types/story.ts';
import { Button } from '../common/Button.tsx';
import { BeatSceneSvg } from '../svg/StorySvg.tsx';
import { EncodingCoCreationPhase } from './EncodingCoCreationPhase.tsx';
import { EventOrderStep } from './EventOrderStep.tsx';
import { RecognitionStep } from './RecognitionStep.tsx';
import { RetentionPhase } from './RetentionPhase.tsx';
import { SourceStep } from './SourceStep.tsx';

export interface CompletedStoryMetrics {
  trial_id: number;
  D: number;
  O: number | null;
  q_i: number;
  s_i: number;
  n_err_i: number;
  intrusion_rate: number;
  patient_origin_accuracy: number | null;
  storyteller_origin_accuracy: number | null;
  realisation_mode: 'template' | 'llm';
  hint_level: HintLevel;
  emotion_state: EmotionState;
  supportTriggered: boolean;
  recallPrompts: StoredRecallPrompt[];
}

type TrialPhase = 'encoding' | 'retention' | 'recognition' | 'order' | 'source' | 'summary';

interface TrialContainerProps {
  sessionId: string;
  trialIndex: number;
  totalTrials: number;
  initialStory: InstantiatedStory;
  llmEnabled: boolean;
  sourceQuestionsEnabled: boolean;
  lambdaRef: number;
  sigmaRef: number;
  recentTrialScores: readonly number[];
  sessionStartTime: number;
  onTrialComplete: (metrics: CompletedStoryMetrics) => void;
  onFinishEarly: () => void;
  onOfferEasierStory: () => void;
}

export const TrialContainer: React.FC<TrialContainerProps> = ({
  sessionId,
  trialIndex,
  totalTrials,
  initialStory,
  llmEnabled,
  sourceQuestionsEnabled,
  lambdaRef,
  sigmaRef,
  recentTrialScores,
  sessionStartTime,
  onTrialComplete,
  onFinishEarly,
  onOfferEasierStory,
}) => {
  const [story, setStory] = useState<InstantiatedStory>(initialStory);
  const [phase, setPhase] = useState<TrialPhase>('encoding');
  const [hintLevel, setHintLevel] = useState<HintLevel>(0);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [emotionState, setEmotionState] = useState<EmotionState>('calm');
  const [supportTriggered, setSupportTriggered] = useState(false);
  const [usedLlmMode, setUsedLlmMode] = useState<'template' | 'llm'>('template');

  const [recogData, setRecogData] = useState<{
    D: number;
    n_err_i: number;
    intrusionRate: number;
    patientOriginAccuracy: number | null;
    storytellerOriginAccuracy: number | null;
    accuracyByFactType: Partial<Record<FactType, number>>;
    latencies: number[];
  }>({
    D: 1,
    n_err_i: 0,
    intrusionRate: 0,
    patientOriginAccuracy: null,
    storytellerOriginAccuracy: null,
    accuracyByFactType: {},
    latencies: [],
  });

  const [orderO, setOrderO] = useState<number | null>(null);
  const [orderLatencyMs, setOrderLatencyMs] = useState<number | null>(null);
  const [pendingMetrics, setPendingMetrics] = useState<CompletedStoryMetrics | null>(null);

  useEffect(() => {
    setStory(initialStory);
    setPhase('encoding');
    setHintLevel(0);
    setHintMessage(null);
    setSupportTriggered(false);
    setUsedLlmMode('template');
    setOrderO(null);
    setOrderLatencyMs(null);
    setPendingMetrics(null);
  }, [initialStory.seed, trialIndex]);

  const escalateHint = (level: HintLevel) => {
    if (level === 0) return;
    setHintLevel(level);
    setSupportTriggered(true);
    const msg = MESSAGE_SERVICE.getTieredHintMessage({
      level,
      focusFact: story.allFacts[0],
      focusBeat: story.beats[0],
    });
    setHintMessage(msg);
    speechService.speak(msg);
  };

  const checkLatencyAndEmotion = (latencyMs: number) => {
    const est = estimateEmotionState({
      recentTrialScores,
      latestLatencyMs: latencyMs,
      lambdaRef,
      sigmaRef,
      sessionStartTime,
    });
    setEmotionState(est.state);

    if (est.recommendedAction === 'escalate_hint' || est.recommendedAction === 'offer_easier_or_break') {
      const dec = evaluateHintEscalation({
        currentHintLevel: hintLevel,
        recentTrialScores,
        latencyMs,
        lambdaRef,
        sigmaRef,
      });
      if (dec.shouldEscalate) {
        escalateHint(dec.nextLevel);
      }
    }
  };

  useEffect(() => {
    if (phase !== 'recognition') return;
    const dec = evaluateHintEscalation({
      currentHintLevel: hintLevel,
      recentTrialScores,
      latencyMs: lambdaRef,
      lambdaRef,
      sigmaRef,
    });
    if (dec.shouldEscalate) {
      escalateHint(dec.nextLevel);
    }
  }, [phase]);

  const handleManualHint = () => {
    const dec = evaluateHintEscalation({
      currentHintLevel: hintLevel,
      recentTrialScores,
      latencyMs: lambdaRef,
      lambdaRef,
      sigmaRef,
      manualRequest: true,
    });
    if (dec.shouldEscalate) {
      escalateHint(dec.nextLevel);
    }
  };

  const finalizeTrialMetrics = (finalO: number | null, finalOrderLatency: number | null) => {
    const allLatencies = [...recogData.latencies];
    if (finalOrderLatency !== null) allLatencies.push(finalOrderLatency);
    const medianLatency = calculateMedian(allLatencies);

    const q_i = calculateCompositeQualityQ(recogData.D, finalO);
    const phi_i = calculatePhi(medianLatency, lambdaRef);
    const s_i = calculateTrialScore({
      q_i,
      phi_i,
      n_err_i: recogData.n_err_i,
      h_i: hintLevel,
    });

    const emotion = estimateEmotionState({
      recentTrialScores: [...recentTrialScores, s_i],
      latestLatencyMs: medianLatency,
      lambdaRef,
      sigmaRef,
      sessionStartTime,
    });
    setEmotionState(emotion.state);

    void storageService.logEvent({
      type: 'TRIAL_EVENT',
      session_id: sessionId,
      trial_id: trialIndex + 1,
      skeleton_id: story.skeletonId,
      D: Number(recogData.D.toFixed(4)),
      O: finalO !== null ? Number(finalO.toFixed(4)) : null,
      q: Number(q_i.toFixed(4)),
      s_i: Number(s_i.toFixed(4)),
      n_intrusions: recogData.n_err_i,
      patient_origin_accuracy: recogData.patientOriginAccuracy,
      storyteller_origin_accuracy: recogData.storytellerOriginAccuracy,
      accuracy_by_fact_type: recogData.accuracyByFactType,
      realisation_mode: usedLlmMode,
      latency_ms: Math.round(medianLatency),
      hint_level: hintLevel,
      delta: story.delta,
      emotion_state: emotion.state,
      timestamp: Date.now(),
    });

    const recallPrompts: StoredRecallPrompt[] = story.statements.slice(0, 3).map((st) => ({
      id: st.id,
      storyTitle: story.title,
      text: st.text,
      isFoil: st.isFoil,
      factType: st.factType,
      sceneKey: st.sceneKey,
    }));

    setPendingMetrics({
      trial_id: trialIndex + 1,
      D: recogData.D,
      O: finalO,
      q_i,
      s_i,
      n_err_i: recogData.n_err_i,
      intrusion_rate: recogData.intrusionRate,
      patient_origin_accuracy: recogData.patientOriginAccuracy,
      storyteller_origin_accuracy: recogData.storytellerOriginAccuracy,
      realisation_mode: usedLlmMode,
      hint_level: hintLevel,
      emotion_state: emotion.state,
      supportTriggered: supportTriggered || emotion.state === 'anxious' || emotion.state === 'frustrated',
      recallPrompts,
    });

    speechService.speak(MESSAGE_SERVICE.getEncouragementAfterStoryQuestions());
    setPhase('summary');
  };

  const isRetrieval =
    phase === 'recognition' || phase === 'order' || phase === 'source' || phase === 'summary';

  const fullStoryLines = story.beats.flatMap((b) => b.realisedSentences.map((s) => s.text));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', width: '100%' }}>
      <div className="sw-progress-bar">
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>
          {trialIndex + 1} of {totalTrials} stories told
        </span>

        <div className="sw-phase-pills" aria-label="Story stages">
          <span className={`sw-phase-pill ${phase === 'encoding' ? 'active' : 'done'}`}>
            1. Weave Story
          </span>
          <span
            className={`sw-phase-pill ${
              phase === 'retention' ? 'active' : isRetrieval ? 'done' : ''
            }`}
          >
            2. Breather
          </span>
          <span className={`sw-phase-pill ${isRetrieval ? 'active' : ''}`}>
            3. Story Check
          </span>
        </div>

        {isRetrieval && phase !== 'summary' && (
          <Button
            variant="outline"
            icon={<HelpCircle size={18} />}
            disabled={hintLevel >= 3}
            onClick={handleManualHint}
            style={{ minHeight: '42px', padding: '0.35rem 0.85rem', fontSize: '0.88rem' }}
          >
            {hintLevel === 0 ? 'Need a Hint?' : `Hint L${hintLevel}/3`}
          </Button>
        )}
      </div>

      {hintMessage && phase !== 'summary' && (
        <div className="sw-support-banner" role="status" aria-live="polite">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, marginBottom: '0.2rem' }}>
            <Sparkles size={18} color="#D97706" />
            <span>Helpful Hint (Level {hintLevel})</span>
          </div>
          <p style={{ margin: 0, fontSize: '0.96rem', color: 'var(--text-muted)' }}>{hintMessage}</p>
        </div>
      )}

      {(emotionState === 'anxious' || emotionState === 'frustrated' || emotionState === 'fatigued') && phase !== 'summary' && (
        <div
          className="sw-support-banner"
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
                onClick={onOfferEasierStory}
                style={{ minHeight: '42px', padding: '0.35rem 0.85rem', fontSize: '0.86rem' }}
              >
                Try an Easier Story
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
        <EncodingCoCreationPhase
          story={story}
          llmEnabled={llmEnabled}
          onChoiceMade={({ beatId, slot, chosenOption, presentedOptions, latencyMs }) => {
            const nextStory = applyPatientChoiceToStory(story, beatId, chosenOption);
            setStory(nextStory);
            void storageService.logEvent({
              type: 'CHOICE_EVENT',
              session_id: sessionId,
              trial_id: trialIndex + 1,
              beat_id: beatId,
              slot,
              chosen_fact_id: chosenOption.id,
              options_shown: presentedOptions.map((o) => o.id),
              latency_ms: latencyMs,
              timestamp: Date.now(),
            });
            return nextStory;
          }}
          onBeatRealised={(beatId, outcome: RealisationOutcome) => {
            if (outcome.mode === 'llm') setUsedLlmMode('llm');
            void storageService.logEvent({
              type: 'REALISATION_EVENT',
              session_id: sessionId,
              trial_id: trialIndex + 1,
              beat_id: beatId,
              mode: outcome.mode,
              rejected_reasons: outcome.rejectedReasons,
              retries: outcome.retries,
              timestamp: Date.now(),
            });
          }}
          onComplete={(finalStory) => {
            setStory(finalStory);
            setPhase('retention');
          }}
        />
      )}

      {phase === 'retention' && (
        <RetentionPhase
          delta={story.delta}
          seed={story.seed}
          onComplete={() => setPhase('recognition')}
        />
      )}

      {phase === 'recognition' && (
        <RecognitionStep
          statements={story.statements}
          hintLevel={hintLevel}
          onStatementResponded={({ statement, response, correct, latencyMs }) => {
            checkLatencyAndEmotion(latencyMs);
            void storageService.logEvent({
              type: 'RECOGNITION_EVENT',
              session_id: sessionId,
              trial_id: trialIndex + 1,
              fact_id_or_foil_id: statement.factId,
              fact_type: statement.factType,
              origin: statement.origin,
              is_foil: statement.isFoil,
              response,
              correct,
              latency_ms: latencyMs,
              timestamp: Date.now(),
            });
          }}
          onComplete={(responses, latencies) => {
            const computed = calculateRecognitionAccuracyD(story.statements, responses);
            setRecogData({ ...computed, latencies });

            if (story.orderTaskEnabled) {
              setPhase('order');
            } else if (sourceQuestionsEnabled) {
              setPhase('source');
            } else {
              setOrderO(null);
              finalizeTrialMetrics(null, null);
            }
          }}
        />
      )}

      {phase === 'order' && (
        <EventOrderStep
          events={story.orderEvents}
          seed={story.seed}
          onComplete={(chosenOrder, latencyMs) => {
            const correctOrder = story.orderEvents.map((e) => e.beatId);
            const O = calculateOrderAccuracyO(chosenOrder, correctOrder);
            setOrderO(O);
            setOrderLatencyMs(latencyMs);

            void storageService.logEvent({
              type: 'ORDER_EVENT',
              session_id: sessionId,
              trial_id: trialIndex + 1,
              patient_order: chosenOrder,
              correct_order: correctOrder,
              order_accuracy_O: Number(O.toFixed(4)),
              latency_ms: latencyMs,
              timestamp: Date.now(),
            });

            if (sourceQuestionsEnabled) {
              setPhase('source');
            } else {
              finalizeTrialMetrics(O, latencyMs);
            }
          }}
        />
      )}

      {phase === 'source' && (
        <SourceStep
          facts={story.allFacts.filter((f) => f.origin === 'patient' || f.type === 'object')}
          onComplete={() => {
            finalizeTrialMetrics(orderO, orderLatencyMs);
          }}
        />
      )}

      {phase === 'summary' && pendingMetrics && (
        <div className="sw-card sw-animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', textAlign: 'center' }}>
          <div className="sw-pill-tag" style={{ background: 'var(--ca-green-tint)' }}>
            <BookOpen size={16} color="#15803D" />
            <span>Keepsake Tale: {story.title}</span>
          </div>

          <BeatSceneSvg sceneKey={story.sceneKey} height={170} />

          <p style={{ margin: 0, fontWeight: 700, fontSize: '1.08rem', maxWidth: '580px' }}>
            {MESSAGE_SERVICE.getEncouragementAfterStoryQuestions()}
          </p>

          <div className="sw-speech-bubble" style={{ maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {fullStoryLines.map((line, i) => (
              <p key={i} className="sw-story-text" style={{ margin: 0 }}>
                {line}
              </p>
            ))}
          </div>

          <Button
            variant="primary"
            size="large"
            onClick={() => onTrialComplete(pendingMetrics)}
            style={{ minWidth: '240px' }}
          >
            <span>Continue</span>
            <ArrowRight size={20} />
          </Button>
        </div>
      )}
    </div>
  );
};
