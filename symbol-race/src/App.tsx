import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { InstructionsModal } from './components/InstructionsModal';
import { SymbolDiscSvg, SymbolRaceIcon } from './components/SymbolSvg';
import {
  evaluateResponse,
  generateSymbolQueue,
  NO_GO_HOLD_MS,
  TOKENS_PER_ROUND,
} from './engine/symbolEngine';
import { soundService } from './services/soundService';
import type { ExpectedAction, SymbolToken } from './types/game';

type Phase = 'playing' | 'paused' | 'instructions' | 'round_clear';

const VISIBLE_STACK = 4;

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
        game_type: 'symbol_race',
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
  const [seed, setSeed] = useState(() => Date.now() % 100000);
  const [queue, setQueue] = useState<SymbolToken[]>(() => generateSymbolQueue(TOKENS_PER_ROUND, seed, 1));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [phase, setPhase] = useState<Phase>('playing');
  const [returnPhaseAfterHelp, setReturnPhaseAfterHelp] = useState<Phase>('playing');
  const [muted, setMuted] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean; key: number } | null>(null);

  const roundStartRef = useRef<number>(Date.now());
  const tokenStartRef = useRef<number>(performance.now());
  const holdElapsedRef = useRef<number>(0);
  const reactionTimesRef = useRef<number[]>([]);
  const advanceLockRef = useRef<boolean>(false);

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

  const activeToken = queue[currentIndex] ?? null;

  const visibleTokens = useMemo(() => {
    // Bottom item is queue[currentIndex], stack upcoming items upward
    return queue.slice(currentIndex, currentIndex + VISIBLE_STACK).reverse();
  }, [queue, currentIndex]);

  const progressPct = queue.length > 0 ? Math.round((currentIndex / queue.length) * 100) : 0;

  const finishRound = useCallback(
    (finalScore: number, finalCorrect: number, finalAttempts: number) => {
      setPhase('round_clear');
      const durationSeconds = Math.max(1, Math.round((Date.now() - roundStartRef.current) / 1000));
      const accuracyPct =
        finalAttempts > 0 ? Math.round((finalCorrect / finalAttempts) * 100) : 100;
      const rts = reactionTimesRef.current;
      const avgReactionMs =
        rts.length > 0 ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : 850;

      void submitSessionMetrics({
        level,
        score: finalScore,
        maxScore: queue.length * 15,
        durationSeconds,
        accuracyPct,
        avgReactionMs,
        hintsUsed,
      });
    },
    [hintsUsed, level, queue.length]
  );

  const commitOutcome = useCallback(
    (token: SymbolToken, action: ExpectedAction) => {
      if (advanceLockRef.current) return;
      advanceLockRef.current = true;

      const result = evaluateResponse(token, action);
      if (result.correct) {
        if (action === 'hold') {
          soundService.playHoldClear();
        } else {
          soundService.playCorrect();
        }
      } else {
        soundService.playSoftNudge();
      }

      if (action !== 'hold') {
        const latency = Math.round(performance.now() - tokenStartRef.current);
        reactionTimesRef.current.push(Math.min(5000, Math.max(120, latency)));
      }

      const nextScore = score + result.pointsAwarded;
      const nextCorrect = correctCount + (result.correct ? 1 : 0);
      const nextAttempts = attemptsCount + 1;
      const nextIndex = currentIndex + 1;

      setScore(nextScore);
      setCorrectCount(nextCorrect);
      setAttemptsCount(nextAttempts);
      setFeedback({ text: result.feedbackText, ok: result.correct, key: Date.now() });
      setHoldProgress(0);
      holdElapsedRef.current = 0;

      if (nextIndex >= queue.length) {
        setCurrentIndex(nextIndex);
        advanceLockRef.current = false;
        finishRound(nextScore, nextCorrect, nextAttempts);
      } else {
        setCurrentIndex(nextIndex);
        tokenStartRef.current = performance.now();
        advanceLockRef.current = false;
      }
    },
    [attemptsCount, correctCount, currentIndex, finishRound, queue.length, score]
  );

  const handleAction = useCallback(
    (side: 'left' | 'right') => {
      if (phase !== 'playing' || !activeToken) return;
      commitOutcome(activeToken, side);
    },
    [activeToken, commitOutcome, phase]
  );

  // Auto-hide feedback pill cleanly
  useEffect(() => {
    if (!feedback) return;
    const id = window.setTimeout(() => setFeedback(null), 1300);
    return () => window.clearTimeout(id);
  }, [feedback]);

  // Go/No-Go Cross hold timer (cleanly pauses and resumes without drifting)
  useEffect(() => {
    if (phase !== 'playing' || !activeToken) return;
    tokenStartRef.current = performance.now();
    if (activeToken.kind !== 'cross') {
      holdElapsedRef.current = 0;
      setHoldProgress(0);
      return;
    }

    let lastTick = performance.now();
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const dt = now - lastTick;
      lastTick = now;
      holdElapsedRef.current += dt;
      const ratio = Math.min(1, holdElapsedRef.current / NO_GO_HOLD_MS);
      setHoldProgress(ratio);

      if (holdElapsedRef.current >= NO_GO_HOLD_MS) {
        window.clearInterval(intervalId);
        commitOutcome(activeToken, 'hold');
      }
    }, 40);

    return () => window.clearInterval(intervalId);
  }, [activeToken, commitOutcome, phase]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (phase === 'playing') {
          e.preventDefault();
          handleAction('left');
        }
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (phase === 'playing') {
          e.preventDefault();
          handleAction('right');
        }
      } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (phase === 'instructions') {
          setPhase(returnPhaseAfterHelp);
        } else if (phase === 'playing') {
          setPhase('paused');
        } else if (phase === 'paused') {
          setPhase('playing');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAction, phase, returnPhaseAfterHelp]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundService.setMuted(next);
  };

  const handleOpenInstructions = () => {
    setReturnPhaseAfterHelp(phase === 'round_clear' ? 'playing' : phase);
    setHintsUsed((h) => h + 1);
    setPhase('instructions');
  };

  const startRound = (nextLevel: number) => {
    const nextSeed = (seed + 7919 + nextLevel * 31) % 1000000;
    setLevel(nextLevel);
    setSeed(nextSeed);
    setQueue(generateSymbolQueue(TOKENS_PER_ROUND, nextSeed, nextLevel));
    setCurrentIndex(0);
    setCorrectCount(0);
    setAttemptsCount(0);
    setHoldProgress(0);
    holdElapsedRef.current = 0;
    reactionTimesRef.current = [];
    roundStartRef.current = Date.now();
    tokenStartRef.current = performance.now();
    advanceLockRef.current = false;
    setFeedback(null);
    setPhase('playing');
  };

  const accuracyDisplay =
    attemptsCount > 0 ? Math.round((correctCount / attemptsCount) * 100) : 100;

  return (
    <div className="sr-shell">
      {/* Top Bar matching Screenshot */}
      <header className="sr-topbar">
        <div className="sr-brand-group">
          <div className="sr-icon-frame">
            <SymbolRaceIcon size={42} />
          </div>
          <div>
            <div className="sr-sublabel">Coordination</div>
            <div className="sr-title">Symbol Race</div>
          </div>
        </div>

        <div className="sr-actions">
          {!isEmbedded && (
            <a href="/app" target="_top" className="sr-pill-btn" aria-label="Back to Games Hub">
              ← Hub
            </a>
          )}
          <button
            type="button"
            className="sr-pill-btn"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          >
            {muted ? '🔇 Muted' : '🔊 Sound'}
          </button>
          <button
            type="button"
            className="sr-circle-pause"
            onClick={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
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

      {/* Green Progress Strip */}
      <div
        className="sr-progress-track"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Round progress"
      >
        <div className="sr-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Main Arena */}
      <main className="sr-arena">
        <div className="sr-center-rail" aria-hidden="true" />

        <div className="sr-hud-chip">
          Level {level} • Score {score}
        </div>

        <button
          type="button"
          className="sr-help-fab"
          onClick={handleOpenInstructions}
          aria-label="Open instructions"
          title="Instructions"
        >
          ?
        </button>

        {feedback && (
          <div
            key={feedback.key}
            className="sr-feedback-pill"
            role="status"
            aria-live="polite"
            style={{
              borderColor: feedback.ok ? '#16A34A' : '#0284C7',
              background: feedback.ok ? '#DCFCE7' : '#E0F2FE',
              color: '#0F172A',
            }}
          >
            {feedback.text}
          </div>
        )}

        {/* Left Orange Paddle */}
        <button
          type="button"
          className="sr-paddle sr-paddle-left"
          onClick={() => handleAction('left')}
          aria-label="Touch Left Orange Side"
        >
          <span style={{ fontSize: '1.15rem', opacity: 0.92 }}>←</span>
          <span>LEFT</span>
        </button>

        {/* Center Stacked Symbol Stream */}
        <section className="sr-token-column" aria-label="Symbol stream">
          {visibleTokens.map((token, idx) => {
            const isBottomActive = idx === visibleTokens.length - 1;
            const distanceFromActive = visibleTokens.length - 1 - idx;
            const size = isBottomActive ? 98 : Math.max(76, 92 - distanceFromActive * 6);

            if (isBottomActive) {
              return (
                <div
                  key={token.id}
                  className="sr-active-ring"
                  style={{ marginTop: 4 }}
                  aria-label={`Current symbol: ${token.color} ${token.kind.replace('_', ' ')}`}
                >
                  <SymbolDiscSvg
                    kind={token.kind}
                    color={token.color}
                    size={size}
                    holdProgress={holdProgress}
                  />
                </div>
              );
            }

            return (
              <div
                key={token.id}
                style={{
                  marginBottom: -14,
                  zIndex: idx + 1,
                  transform: `scale(${1 - distanceFromActive * 0.04})`,
                }}
              >
                <SymbolDiscSvg kind={token.kind} color={token.color} size={size} dimmed />
              </div>
            );
          })}
        </section>

        {/* Right Blue Paddle */}
        <button
          type="button"
          className="sr-paddle sr-paddle-right"
          onClick={() => handleAction('right')}
          aria-label="Touch Right Blue Side"
        >
          <span style={{ fontSize: '1.15rem', opacity: 0.92 }}>→</span>
          <span>RIGHT</span>
        </button>
      </main>

      {/* Instructions Modal */}
      {phase === 'instructions' && (
        <InstructionsModal onContinue={() => setPhase(returnPhaseAfterHelp)} />
      )}

      {/* Pause Modal */}
      {phase === 'paused' && (
        <div className="sr-overlay" role="dialog" aria-modal="true" aria-labelledby="sr-paused-title">
          <div className="sr-instructions-card">
            <h2
              id="sr-paused-title"
              style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 900 }}
            >
              Game Paused
            </h2>
            <p style={{ margin: 0, color: 'var(--text-dim)', fontWeight: 600 }}>
              Take your time. Ready when you are!
            </p>
            <button type="button" className="sr-continue-btn" onClick={() => setPhase('playing')}>
              Resume
            </button>
            <button type="button" className="sr-btn-outline" onClick={handleOpenInstructions}>
              View Instructions
            </button>
            <a href="/app" target="_top" className="sr-btn-outline">
              ← Back to Games Hub
            </a>
          </div>
        </div>
      )}

      {/* Round Clear Modal */}
      {phase === 'round_clear' && (
        <div className="sr-overlay" role="dialog" aria-modal="true" aria-labelledby="sr-clear-title">
          <div className="sr-instructions-card">
            <h2
              id="sr-clear-title"
              style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 900 }}
            >
              Level {level} Clear!
            </h2>
            <p style={{ margin: 0, color: 'var(--text-dim)', fontWeight: 600 }}>
              Wonderful focus and coordination across all {queue.length} symbols.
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
                  background: '#F0F9FF',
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
            <button
              type="button"
              className="sr-continue-btn"
              onClick={() => startRound(level + 1)}
            >
              Continue to Level {level + 1}
            </button>
            <a href="/app" target="_top" className="sr-btn-outline">
              ← Back to Games Hub
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
