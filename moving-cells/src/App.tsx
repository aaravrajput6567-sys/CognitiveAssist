import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MovingCellsIcon } from './components/MovingCellsIcon';
import { TutorialOverlay } from './components/TutorialOverlay';
import {
  evaluateCellTap,
  generatePuzzleRound,
  TRIALS_PER_ROUND,
} from './engine/cellEngine';
import { soundService } from './services/soundService';
import type { CellItem, CellPhase, GridCoord } from './types/game';

const PHASE_HEADINGS: Record<Exclude<CellPhase, 'paused' | 'round_clear'>, string> = {
  memorize: 'Memorize cell positions',
  move: 'Cells move',
  stop: 'Cells stop',
  guess: 'Guess cell positions',
};

const PHASE_DOT_INDEX: Record<Exclude<CellPhase, 'paused' | 'round_clear'>, number> = {
  memorize: 0,
  move: 1,
  stop: 2,
  guess: 3,
};

async function submitSessionMetrics(payload: {
  level: number;
  score: number;
  maxScore: number;
  durationSeconds: number;
  accuracyPct: number;
  avgReactionMs: number;
  hintsUsed: number;
}) {
  try {
    const rawUser = localStorage.getItem('ca_user_id');
    const userId = rawUser ? Number(rawUser) || 1 : 1;
    await fetch('/api/games/session/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        game_type: 'moving_cells',
        difficulty_level: payload.level,
        score: payload.score,
        max_score: payload.maxScore,
        duration_seconds: payload.durationSeconds,
        accuracy_pct: payload.accuracyPct,
        avg_reaction_ms: payload.avgReactionMs,
        hints_used: payload.hintsUsed,
        fatigue_score_avg: 0.1,
        adaptations_applied: 0,
      }),
    });
  } catch {
    // Offline or standalone preview — silently ignore telemetry errors
  }
}

export default function App() {
  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;

  const [level, setLevel] = useState(1);
  const [trialIndex, setTrialIndex] = useState(0);
  const [seed, setSeed] = useState(() => Date.now() % 100000);
  const [puzzle, setPuzzle] = useState(() => generatePuzzleRound(1, seed, 0));

  const [phase, setPhase] = useState<CellPhase>('memorize');
  const [pausedReturnPhase, setPausedReturnPhase] = useState<CellPhase>('guess');
  const [showTutorial, setShowTutorial] = useState(false);

  /** Current step index into cell.trajectory[0..moveSteps] */
  const [moveStep, setMoveStep] = useState(0);
  /** Vacated coordinates from previous step to render faint cyan outline boxes */
  const [vacatedSlots, setVacatedSlots] = useState<GridCoord[]>([]);
  const [foundIds, setFoundIds] = useState<Set<string>>(() => new Set());
  const [softMissedIds, setSoftMissedIds] = useState<Set<string>>(() => new Set());
  const [hintCellId, setHintCellId] = useState<string | null>(null);

  const [score, setScore] = useState(0);
  const [totalTaps, setTotalTaps] = useState(0);
  const [correctTaps, setCorrectTaps] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const roundStartRef = useRef<number>(Date.now());
  const guessStartRef = useRef<number>(performance.now());
  const reactionTimesRef = useRef<number[]>([]);
  const lockTapRef = useRef<boolean>(false);

  // Sync CognitiveAssist dark/light theme preference
  useEffect(() => {
    const applyTheme = () => {
      const dark = localStorage.getItem('ca_theme') === 'dark';
      document.body.classList.toggle('dark-theme', dark);
    };
    applyTheme();
    window.addEventListener('storage', applyTheme);
    return () => window.removeEventListener('storage', applyTheme);
  }, []);

  const targetCount = puzzle.spec.targetCount;
  const moveStepsTotal = puzzle.spec.moveSteps;

  // Orchestrate memorize -> move (step 1..N) -> stop -> guess
  useEffect(() => {
    if (showTutorial || phase === 'paused' || phase === 'round_clear' || phase === 'guess') {
      return;
    }

    if (phase === 'memorize') {
      setMoveStep(0);
      setVacatedSlots([]);
      const id = window.setTimeout(() => {
        setPhase('move');
      }, puzzle.spec.memorizeMs);
      return () => window.clearTimeout(id);
    }

    if (phase === 'move') {
      if (moveStep < moveStepsTotal) {
        const nextStep = moveStep + 1;
        // Gentle rhythm: brief pause before step 1, plus a short settle beat between moves
        const delay = moveStep === 0 ? 220 : puzzle.spec.stepDurationMs + 320;
        const id = window.setTimeout(() => {
          const prevCoords = puzzle.cells.map((c) => c.trajectory[moveStep]);
          const nextCoordKeys = new Set(
            puzzle.cells.map((c) => {
              const p = c.trajectory[nextStep];
              return `${p.row},${p.col}`;
            })
          );
          const vacated = prevCoords.filter((p) => !nextCoordKeys.has(`${p.row},${p.col}`));
          setVacatedSlots(vacated);
          setMoveStep(nextStep);
          soundService.playMoveStep();
        }, delay);
        return () => window.clearTimeout(id);
      }

      // Finished final move animation -> transition to Cells stop
      const stopDelay = window.setTimeout(() => {
        setVacatedSlots([]);
        setPhase('stop');
      }, puzzle.spec.stepDurationMs + 120);
      return () => window.clearTimeout(stopDelay);
    }

    if (phase === 'stop') {
      const id = window.setTimeout(() => {
        guessStartRef.current = performance.now();
        lockTapRef.current = false;
        setPhase('guess');
      }, 750);
      return () => window.clearTimeout(id);
    }
  }, [moveStep, moveStepsTotal, phase, puzzle, showTutorial]);

  const startTrial = useCallback(
    (nextLevel: number, nextTrialIdx: number, nextSeed: number) => {
      const nextPuzzle = generatePuzzleRound(nextLevel, nextSeed, nextTrialIdx);
      setPuzzle(nextPuzzle);
      setFoundIds(new Set());
      setSoftMissedIds(new Set());
      setHintCellId(null);
      setStatusMessage(null);
      setMoveStep(0);
      setVacatedSlots([]);
      lockTapRef.current = false;
      setPhase('memorize');
    },
    []
  );

  const finishWholeRound = useCallback(
    (finalScore: number, finalCorrect: number, finalAttempts: number) => {
      setPhase('round_clear');
      soundService.playRoundWin();
      const durationSeconds = Math.max(1, Math.round((Date.now() - roundStartRef.current) / 1000));
      const accuracyPct =
        finalAttempts > 0 ? Math.round((finalCorrect / finalAttempts) * 100) : 100;
      const rts = reactionTimesRef.current;
      const avgReactionMs =
        rts.length > 0 ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : 1200;

      void submitSessionMetrics({
        level,
        score: finalScore,
        maxScore: TRIALS_PER_ROUND * targetCount * 20,
        durationSeconds,
        accuracyPct,
        avgReactionMs,
        hintsUsed,
      });
    },
    [hintsUsed, level, targetCount]
  );

  const handleTileTap = (cell: CellItem) => {
    if (phase !== 'guess' || lockTapRef.current) return;

    const result = evaluateCellTap(cell, foundIds);
    if (result.alreadyPicked) return;

    const latency = Math.round(performance.now() - guessStartRef.current);
    reactionTimesRef.current.push(Math.min(6000, Math.max(150, latency)));

    const nextAttempts = totalTaps + 1;
    setTotalTaps(nextAttempts);

    if (result.correct) {
      const nextFound = new Set(foundIds);
      nextFound.add(cell.id);
      const nextCorrect = correctTaps + 1;
      const nextScore = score + result.pointsAwarded;

      setFoundIds(nextFound);
      setCorrectTaps(nextCorrect);
      setScore(nextScore);
      setHintCellId(null);
      soundService.playFound(nextFound.size - 1);

      if (nextFound.size >= targetCount) {
        lockTapRef.current = true;
        setStatusMessage('All cells found!');
        window.setTimeout(() => {
          const nextTrial = trialIndex + 1;
          if (nextTrial >= TRIALS_PER_ROUND) {
            setTrialIndex(nextTrial);
            finishWholeRound(nextScore, nextCorrect, nextAttempts);
          } else {
            setTrialIndex(nextTrial);
            startTrial(level, nextTrial, seed);
          }
        }, 750);
      } else {
        setStatusMessage(`${nextFound.size} of ${targetCount} found`);
      }
    } else {
      soundService.playSoftNudge();
      const nextMissed = new Set(softMissedIds);
      nextMissed.add(cell.id);
      setSoftMissedIds(nextMissed);
      if (nextMissed.size >= 2) {
        const remaining = puzzle.cells.find((c) => c.isTarget && !foundIds.has(c.id));
        if (remaining) {
          setHintCellId(remaining.id);
          setStatusMessage('Gentle hint — look for the highlighted tile');
          return;
        }
      }
      setStatusMessage(result.feedbackText);
    }
  };

  const handleUseHint = () => {
    if (phase !== 'guess') return;
    const remaining = puzzle.cells.find((c) => c.isTarget && !foundIds.has(c.id));
    if (!remaining) return;
    setHintsUsed((h) => h + 1);
    setHintCellId(remaining.id);
    setStatusMessage('Look for the highlighted outline');
  };

  const handleStartNextLevel = () => {
    const nextLevel = level + 1;
    const nextSeed = (seed + 4999 + nextLevel * 41) % 1000000;
    setLevel(nextLevel);
    setSeed(nextSeed);
    setTrialIndex(0);
    setTotalTaps(0);
    setCorrectTaps(0);
    reactionTimesRef.current = [];
    roundStartRef.current = Date.now();
    startTrial(nextLevel, 0, nextSeed);
  };

  const handleTogglePause = useCallback(() => {
    if (phase === 'round_clear') return;
    if (phase === 'paused') {
      setPhase(pausedReturnPhase);
    } else {
      setPausedReturnPhase(phase);
      setPhase('paused');
    }
  }, [pausedReturnPhase, phase]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (showTutorial) {
          setShowTutorial(false);
        } else {
          handleTogglePause();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePause, showTutorial]);

  const progressPct = Math.round((trialIndex / TRIALS_PER_ROUND) * 100);
  const accuracyDisplay = totalTaps > 0 ? Math.round((correctTaps / totalTaps) * 100) : 100;

  const activePhaseForLabels: Exclude<CellPhase, 'paused' | 'round_clear'> =
    phase === 'paused' || phase === 'round_clear' ? 'guess' : phase;

  const phaseDotIdx = PHASE_DOT_INDEX[activePhaseForLabels];

  // Grid cell geometry percentages inside square board
  const cols = puzzle.spec.cols;
  const rows = puzzle.spec.rows;
  const cellSizePct = 100 / Math.max(cols, rows);
  const gapPct = 2.4;

  const ghostOffsets = useMemo(() => {
    return vacatedSlots.map((slot) => ({
      key: `${slot.row}-${slot.col}`,
      left: `${slot.col * cellSizePct + gapPct / 2}%`,
      top: `${slot.row * cellSizePct + gapPct / 2}%`,
      size: `${cellSizePct - gapPct}%`,
    }));
  }, [cellSizePct, vacatedSlots]);

  return (
    <div className="mc-shell">
      {/* Top Bar */}
      <header className="mc-topbar">
        <div className="mc-brand-group">
          <div className="mc-icon-frame">
            <MovingCellsIcon size={42} />
          </div>
          <div>
            <div className="mc-sublabel">Memory</div>
            <div className="mc-title">Moving Cells</div>
          </div>
        </div>

        <div className="mc-actions">
          {!isEmbedded && (
            <a href="/app" target="_top" className="mc-pill-btn" aria-label="Back to Games Hub">
              ← Hub
            </a>
          )}
          <button
            type="button"
            className="mc-pill-btn"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              soundService.setMuted(next);
            }}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          >
            {muted ? '🔇 Muted' : '🔊 Sound'}
          </button>
          <button
            type="button"
            className="mc-circle-pause"
            onClick={handleTogglePause}
            aria-label={phase === 'paused' ? 'Resume game' : 'Pause game'}
          >
            {phase === 'paused' ? (
              <span style={{ fontSize: '1.15rem', marginLeft: 2 }}>▶</span>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4.5" height="16" rx="1.5" />
                <rect x="13.5" y="4" width="4.5" height="16" rx="1.5" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Blue Progress Strip */}
      <div
        className="mc-progress-track"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Round progress"
      >
        <div className="mc-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Main Arena */}
      <main className="mc-arena">
        <div className="mc-hud-row">
          <div className="mc-hud-chip">
            Level {level} • {Math.min(trialIndex + 1, TRIALS_PER_ROUND)}/{TRIALS_PER_ROUND} • Score {score}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            {phase === 'guess' && (
              <button
                type="button"
                className="mc-pill-btn"
                onClick={handleUseHint}
                style={{ minHeight: 40, padding: '0.3rem 0.75rem', fontSize: '0.82rem' }}
              >
                💡 Hint
              </button>
            )}
            <button
              type="button"
              className="mc-help-fab"
              onClick={() => setShowTutorial(true)}
              aria-label="How to play"
              title="How to play"
            >
              ?
            </button>
          </div>
        </div>

        {/* Phase Heading matching the 4 screenshots */}
        <div>
          <h1 className="mc-phase-heading">{PHASE_HEADINGS[activePhaseForLabels]}</h1>
          <div className="mc-substatus" role="status" aria-live="polite">
            {statusMessage ??
              (phase === 'guess'
                ? `Tap the ${targetCount} cells (${foundIds.size}/${targetCount} found)`
                : phase === 'memorize'
                  ? `Remember these ${targetCount} blue cells`
                  : phase === 'move'
                    ? 'Keep watching as the tiles shift…'
                    : 'Get ready to tap!')}
          </div>
        </div>

        {/* Spatial Matrix Stage */}
        <section className="mc-board-wrap" aria-label="Moving cells board">
          {phase === 'move' &&
            ghostOffsets.map((g) => (
              <div
                key={g.key}
                className="mc-ghost-slot"
                style={{ left: g.left, top: g.top, width: g.size, height: g.size }}
              />
            ))}

          {puzzle.cells.map((cell, idx) => {
            const pos = cell.trajectory[Math.min(moveStep, cell.trajectory.length - 1)];
            const showBlue =
              phase === 'memorize' ? cell.isTarget : foundIds.has(cell.id);
            const isMissed = phase === 'guess' && softMissedIds.has(cell.id);
            const isHinted = phase === 'guess' && hintCellId === cell.id;

            return (
              <button
                key={cell.id}
                type="button"
                disabled={phase !== 'guess'}
                onClick={() => handleTileTap(cell)}
                className={`mc-tile-btn ${showBlue ? 'target-blue' : ''} ${isMissed ? 'soft-miss' : ''} ${isHinted ? 'hint-pulse' : ''}`}
                aria-label={`Tile ${idx + 1}${showBlue ? ' (highlighted)' : ''}`}
                style={{
                  left: `${pos.col * cellSizePct + gapPct / 2}%`,
                  top: `${pos.row * cellSizePct + gapPct / 2}%`,
                  width: `${cellSizePct - gapPct}%`,
                  height: `${cellSizePct - gapPct}%`,
                  transitionDuration: `${puzzle.spec.stepDurationMs}ms, ${puzzle.spec.stepDurationMs}ms, 0.22s, 0.22s, 0.12s, 0.2s`,
                }}
              />
            );
          })}
        </section>

        {/* 4 Step Dots at bottom matching Screenshots 1-4 */}
        <div className="mc-dots-bar" aria-label={`Phase ${phaseDotIdx + 1} of 4`}>
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`mc-dot ${idx === phaseDotIdx ? 'active' : ''}`}
            />
          ))}
        </div>
      </main>

      {/* Visual Walkthrough Overlay matching the 4 Screenshots */}
      {showTutorial && <TutorialOverlay onClose={() => setShowTutorial(false)} />}

      {/* Pause Modal */}
      {phase === 'paused' && (
        <div className="mc-overlay" role="dialog" aria-modal="true" aria-labelledby="mc-paused-title">
          <div className="mc-card">
            <h2
              id="mc-paused-title"
              style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 900 }}
            >
              Game Paused
            </h2>
            <p style={{ margin: 0, color: 'var(--text-dim)', fontWeight: 600 }}>
              Take a breather whenever you need.
            </p>
            <button type="button" className="mc-continue-btn" onClick={handleTogglePause}>
              Resume
            </button>
            <button
              type="button"
              className="mc-btn-outline"
              onClick={() => setShowTutorial(true)}
            >
              View Visual Guide
            </button>
            <a href="/app" target="_top" className="mc-btn-outline">
              ← Back to Games Hub
            </a>
          </div>
        </div>
      )}

      {/* Round Clear Modal */}
      {phase === 'round_clear' && (
        <div className="mc-overlay" role="dialog" aria-modal="true" aria-labelledby="mc-clear-title">
          <div className="mc-card">
            <h2
              id="mc-clear-title"
              style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 900 }}
            >
              Level {level} Clear!
            </h2>
            <p style={{ margin: 0, color: 'var(--text-dim)', fontWeight: 600 }}>
              Great tracking across all {TRIALS_PER_ROUND} grids!
            </p>
            <div
              style={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.65rem',
              }}
            >
              <div
                style={{
                  background: '#FFFFFF',
                  color: '#0F172A',
                  padding: '0.75rem',
                  borderRadius: 16,
                  border: '2px solid #BAE6FD',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Score</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 900 }}>{score}</div>
              </div>
              <div
                style={{
                  background: '#ECFDF5',
                  color: '#0F172A',
                  padding: '0.75rem',
                  borderRadius: 16,
                  border: '2px solid #A7F3D0',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Accuracy</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 900 }}>{accuracyDisplay}%</div>
              </div>
            </div>
            <button type="button" className="mc-continue-btn" onClick={handleStartNextLevel}>
              Continue to Level {level + 1}
            </button>
            <a href="/app" target="_top" className="mc-btn-outline">
              ← Back to Games Hub
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
