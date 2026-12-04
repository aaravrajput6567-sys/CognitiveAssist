import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Sparkles, Volume2 } from 'lucide-react';
import { DIFFICULTY_CONFIG } from '../../config/difficultyConfig.ts';
import { MESSAGE_SERVICE } from '../../services/messageService.ts';
import { realiseBeatSafely, type RealisationOutcome } from '../../services/realisationAdapter.ts';
import { speechService } from '../../services/speechService.ts';
import type { ChoiceOption, InstantiatedBeat, InstantiatedStory } from '../../types/story.ts';
import { Button } from '../common/Button.tsx';
import { BeatSceneSvg, ChoiceOptionSvg, StorytellerPortraitSvg } from '../svg/StorySvg.tsx';

interface EncodingCoCreationPhaseProps {
  story: InstantiatedStory;
  llmEnabled: boolean;
  onChoiceMade: (params: {
    beatId: string;
    slot: string;
    chosenOption: ChoiceOption;
    presentedOptions: ChoiceOption[];
    latencyMs: number;
  }) => InstantiatedStory;
  onBeatRealised: (beatId: string, outcome: RealisationOutcome) => void;
  onComplete: (finalStory: InstantiatedStory) => void;
}

export const EncodingCoCreationPhase: React.FC<EncodingCoCreationPhaseProps> = ({
  story,
  llmEnabled,
  onChoiceMade,
  onBeatRealised,
  onComplete,
}) => {
  const [beatIdx, setBeatIdx] = useState(0);
  const [activeStory, setActiveStory] = useState<InstantiatedStory>(story);
  const [chosenSoFar, setChosenSoFar] = useState<ChoiceOption[]>([]);
  const [awaitingChoice, setAwaitingChoice] = useState<boolean>(
    Boolean(story.beats[0]?.choiceSlot)
  );
  const [canAdvance, setCanAdvance] = useState(false);
  const [reactionText, setReactionText] = useState<string | null>(null);
  const [recapMode, setRecapMode] = useState(false);
  const [realising, setRealising] = useState(false);

  const choiceShownAtRef = useRef<number>(Date.now());
  const loggedRealisationRef = useRef<Set<string>>(new Set());

  const currentBeat: InstantiatedBeat | undefined = activeStory.beats[beatIdx];

  const runRealisationAndWait = async (
    storySnapshot: InstantiatedStory,
    beat: InstantiatedBeat
  ) => {
    setRealising(true);
    setCanAdvance(false);

    const outcome = await realiseBeatSafely({
      beat,
      maxWords: storySnapshot.maxWordsPerBeat,
      llmEnabled,
    });

    if (!loggedRealisationRef.current.has(beat.beatId)) {
      loggedRealisationRef.current.add(beat.beatId);
      onBeatRealised(beat.beatId, outcome);
    }

    const updatedBeats = storySnapshot.beats.map((b) =>
      b.beatId === beat.beatId
        ? {
            ...b,
            realisedSentences: outcome.sentences,
            realisationMode: outcome.mode,
            eventSummaryLabel: outcome.sentences[0]?.text ?? b.eventSummaryLabel,
          }
        : b
    );
    const updatedOrder = storySnapshot.orderEvents.map((ev) => {
      if (ev.beatId !== beat.beatId) return ev;
      return {
        ...ev,
        label: outcome.sentences[0]?.text ?? ev.label,
      };
    });

    setActiveStory({
      ...storySnapshot,
      beats: updatedBeats,
      orderEvents: updatedOrder,
    });
    setRealising(false);

    const narration = outcome.sentences.map((s) => s.text).join(' ');
    speechService.speak(narration);
  };

  useEffect(() => {
    if (recapMode || !currentBeat) return;

    if (currentBeat.choiceSlot && awaitingChoice) {
      choiceShownAtRef.current = Date.now();
      speechService.speak(currentBeat.choiceSlot.prompt);
      setCanAdvance(false);
      return;
    }

    void runRealisationAndWait(activeStory, currentBeat);

    const timer = window.setTimeout(() => {
      setCanAdvance(true);
    }, DIFFICULTY_CONFIG.MIN_ENCODING_WAIT_MS);

    return () => window.clearTimeout(timer);
  }, [beatIdx, awaitingChoice, recapMode]);

  useEffect(() => {
    if (!recapMode) return;
    setCanAdvance(false);
    const fullText = activeStory.beats
      .flatMap((b) => b.realisedSentences.map((s) => s.text))
      .join(' ');
    speechService.speak(fullText);

    const timer = window.setTimeout(() => {
      setCanAdvance(true);
    }, DIFFICULTY_CONFIG.MIN_ENCODING_WAIT_MS);

    return () => window.clearTimeout(timer);
  }, [recapMode]);

  const handleSelectOption = (option: ChoiceOption) => {
    if (!currentBeat?.choiceSlot || !awaitingChoice) return;
    const latencyMs = Math.max(150, Date.now() - choiceShownAtRef.current);

    const updatedStory = onChoiceMade({
      beatId: currentBeat.beatId,
      slot: currentBeat.choiceSlot.slotId,
      chosenOption: option,
      presentedOptions: currentBeat.choiceSlot.presentedOptions,
      latencyMs,
    });

    setChosenSoFar((prev) => [...prev, option]);
    setActiveStory(updatedStory);
    setReactionText(MESSAGE_SERVICE.getChoiceWarmNote(currentBeat.storytellerReaction));
    setAwaitingChoice(false);
  };

  const handleNext = () => {
    if (!canAdvance || realising) return;
    setReactionText(null);

    if (recapMode) {
      onComplete(activeStory);
      return;
    }

    const nextIdx = beatIdx + 1;
    if (nextIdx < activeStory.beats.length) {
      const nextBeat = activeStory.beats[nextIdx]!;
      setBeatIdx(nextIdx);
      setAwaitingChoice(Boolean(nextBeat.choiceSlot));
    } else {
      setRecapMode(true);
    }
  };

  if (recapMode) {
    const allLines = activeStory.beats.flatMap((b) => b.realisedSentences.map((s) => s.text));
    return (
      <div className="sw-card sw-animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
          <div className="sw-pill-tag" style={{ background: 'var(--ca-green-tint)' }}>
            <BookOpen size={16} />
            <span>Keepsake Story: {activeStory.title}</span>
          </div>

          <Button
            variant="outline"
            icon={<Volume2 size={18} />}
            onClick={() => speechService.speak(allLines.join(' '))}
          >
            Read Full Story
          </Button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <BeatSceneSvg
            sceneKey={activeStory.sceneKey}
            collectedChoices={chosenSoFar}
            interactive
          />
        </div>

        {chosenSoFar.length > 0 && (
          <div className="sw-keepsake-bar">
            <span style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-muted)' }}>
              Your Story Choices:
            </span>
            {chosenSoFar.map((opt) => (
              <span key={opt.id} className="sw-sticker-chip">
                <ChoiceOptionSvg iconKey={opt.iconKey} size={16} />
                <span>{opt.label}</span>
              </span>
            ))}
          </div>
        )}

        <div className="sw-speech-bubble" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          {allLines.map((line, idx) => (
            <p key={idx} className="sw-story-text" style={{ margin: 0 }}>
              {line}
            </p>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.92rem', color: 'var(--text-dim)' }}>
            {canAdvance
              ? 'Ready for a playful card breather!'
              : 'Tap the interactive prop in the scene while reading along…'}
          </span>

          <Button variant="primary" size="large" disabled={!canAdvance} onClick={handleNext} style={{ minWidth: '220px' }}>
            <span>Continue</span>
            <ArrowRight size={20} />
          </Button>
        </div>
      </div>
    );
  }

  if (!currentBeat) return null;

  const beatLines = currentBeat.realisedSentences.map((s) => s.text).join(' ');

  return (
    <div className="sw-card sw-animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
        <div className="sw-pill-tag">
          <BookOpen size={16} />
          <span>{activeStory.title}</span>
        </div>
        <span style={{ fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Chapter {beatIdx + 1} of {activeStory.beats.length}
        </span>
      </div>

      {/* Storyteller Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <StorytellerPortraitSvg size={72} />
        <div style={{ flex: 1, minWidth: '220px' }}>
          <h2 style={{ fontSize: '1.35rem' }}>Dadi Asha — Storyteller</h2>
          <p style={{ margin: '0.15rem 0 0', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            {awaitingChoice
              ? 'Pick one detail to add to our scene!'
              : 'Tap the prop inside the picture or listen along'}
          </p>
        </div>

        {!awaitingChoice && (
          <Button
            variant="outline"
            icon={<Volume2 size={18} />}
            onClick={() => speechService.speak(beatLines)}
            aria-label="Read this story part aloud"
          >
            Listen Again
          </Button>
        )}
      </div>

      {/* Interactive Story Stage showing live chosen items */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <BeatSceneSvg
          sceneKey={currentBeat.sceneKey}
          collectedChoices={chosenSoFar}
          interactive
        />
      </div>

      {chosenSoFar.length > 0 && (
        <div className="sw-keepsake-bar">
          <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)' }}>
            In Our Scene:
          </span>
          {chosenSoFar.map((opt) => (
            <span key={opt.id} className="sw-sticker-chip">
              <ChoiceOptionSvg iconKey={opt.iconKey} size={15} />
              <span>{opt.label}</span>
            </span>
          ))}
        </div>
      )}

      {/* Patient Choice Step (2-3 Large Illustrated Cards) */}
      {currentBeat.choiceSlot && awaitingChoice ? (
        <div className="sw-animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <h3 style={{ fontSize: '1.4rem', textAlign: 'center' }}>
            {currentBeat.choiceSlot.prompt}
          </h3>

          <div className="sw-choice-grid">
            {currentBeat.choiceSlot.presentedOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="sw-choice-card"
                onClick={() => handleSelectOption(opt)}
              >
                <ChoiceOptionSvg iconKey={opt.iconKey} size={42} />
                <span style={{ fontSize: '1.15rem', fontWeight: 800, textTransform: 'capitalize' }}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="sw-animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {reactionText && (
            <div className="sw-support-banner" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={18} color="#D97706" />
              <span style={{ fontWeight: 700 }}>{reactionText}</span>
            </div>
          )}

          <div className="sw-speech-bubble">
            <p className="sw-story-text" style={{ margin: 0 }}>
              {realising ? 'Weaving your choice into the story…' : beatLines}
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>
              {canAdvance
                ? 'Tap Next whenever you are ready.'
                : 'Enjoy exploring the picture for a moment…'}
            </span>

            <Button
              variant="primary"
              size="large"
              disabled={!canAdvance || realising}
              onClick={handleNext}
              style={{ minWidth: '210px' }}
            >
              <span>{beatIdx + 1 < activeStory.beats.length ? 'Next Chapter' : 'Open Full Story'}</span>
              <ArrowRight size={20} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
