import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CrossCanvasBoard } from './components/CrossCanvasBoard.tsx';
import { MascotIcon } from './components/MascotIcon.tsx';
import { attemptHop, createInitialGameState, stepWorld } from './engine/gamePhysics.ts';
import { soundService } from './services/soundService.ts';
import type { CrossGameState, HopDirection } from './types/game.ts';

function getAvgLatency(samples: readonly number[]): number {
  if (samples.length === 0) return 1100;
  return Math.round(samples.reduce((a, b) => a + b, 0) / samples.length);
}

export const App: React.FC = () => {
  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
  const [isDarkTheme] = useState<boolean>(() => localStorage.getItem('ca_theme') === 'dark');
  const [muted, setMuted] = useState<boolean>(false);
  const [gameState, setGameState] = useState<CrossGameState>(() =>
    createInitialGameState({ level: 1, seed: 101, status: 'ready' })
  );

  const stateRef = useRef<CrossGameState>(gameState);
  stateRef.current = gameState;
  const reportedRef = useRef<boolean>(false);

  useEffect(() => {
    document.body.classList.toggle('dark-theme', isDarkTheme);
  }, [isDarkTheme]);

  const reportSessionToBackend = useCallback(async (finalState: CrossGameState) => {
    if (reportedRef.current) return;
    reportedRef.current = true;
    const accuracy =
      finalState.totalHops > 0
        ? Math.min(100, Math.round((finalState.correctHops / finalState.totalHops) * 100))
        : 100;

    try {
      await fetch('/api/games/session/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 1,
          game_type: 'cross_the_road',
          difficulty_level: finalState.level,
          score: finalState.score,
          max_score: Math.max(finalState.score, finalState.level * 16),
          duration_seconds: Math.max(5, Math.round(finalState.elapsedSeconds)),
          accuracy_pct: accuracy,
          avg_reaction_ms: getAvgLatency(finalState.reactionLatenciesMs),
          hints_used: 0,
          fatigue_score_avg: 18.0,
          adaptations_applied: Math.max(0, finalState.level - 1),
        }),
      });
    } catch {
      // Offline / standalone fallback
    }
  }, []);

  // Main smooth animation loop
  useEffect(() => {
    if (gameState.status !== 'playing') return;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const res = stepWorld(stateRef.current, dt);
      stateRef.current = res.state;
      setGameState(res.state);

      if (res.event === 'reset') {
        soundService.playSoftSplash();
      } else if (res.event === 'level_clear') {
        soundService.playGoalFanfare();
      } else if (res.event === 'game_over') {
        soundService.playSoftSplash();
        void reportSessionToBackend(res.state);
      }

      if (res.state.status === 'playing') {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [gameState.status, reportSessionToBackend]);

  const triggerHop = useCallback((dir: HopDirection) => {
    const curr = stateRef.current;
    if (curr.status !== 'playing') return;
    const res = attemptHop(curr, dir, Date.now());
    if (res.hopped) {
      soundService.playHop();
    }
    stateRef.current = res.state;
    setGameState(res.state);
  }, []);

  // Keyboard support (Arrow keys + WASD + Space/Pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stateRef.current.status !== 'playing') return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        e.preventDefault();
        triggerHop('up');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        triggerHop('down');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        triggerHop('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        triggerHop('right');
      } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setGameState((prev) => ({
          ...prev,
          status: prev.status === 'playing' ? 'paused' : prev.status,
        }));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerHop]);

  const handleStartGame = () => {
    reportedRef.current = false;
    setGameState(createInitialGameState({ level: 1, seed: Date.now() % 100000, status: 'playing' }));
  };

  const handleNextLevel = () => {
    const nextLevel = gameState.level + 1;
    setGameState(
      createInitialGameState({
        level: nextLevel,
        seed: gameState.seed + nextLevel * 37,
        prevScore: gameState.score,
        hearts: gameState.hearts,
        status: 'playing',
      })
    );
  };

  const handleTogglePause = () => {
    setGameState((prev) => {
      if (prev.status === 'playing') return { ...prev, status: 'paused' };
      if (prev.status === 'paused') return { ...prev, status: 'playing' };
      return prev;
    });
  };

  const handleToggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundService.setMuted(nextMuted);
  };

  return (
    <div className="ctr-shell">
      <header className="ctr-topbar" role="banner">
        <div className="ctr-brand-group">
          {!isEmbedded && (
            <a href="/app" className="ctr-pill-btn">
              <ArrowLeft size={17} />
              <span>Hub</span>
            </a>
          )}
          <div className="ctr-icon-frame">
            <MascotIcon size={36} />
          </div>
          <div>
            <div className="ctr-sublabel">Visuospatial</div>
            <div className="ctr-title">Cross The Road</div>
          </div>
        </div>

        <div className="ctr-actions">
          <button
            type="button"
            className="ctr-pill-btn"
            onClick={handleToggleSound}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            <span>{muted ? 'Muted' : 'Sound'}</span>
          </button>

          {(gameState.status === 'playing' || gameState.status === 'paused') && (
            <button
              type="button"
              className="ctr-circle-pause"
              onClick={handleTogglePause}
              aria-label={gameState.status === 'paused' ? 'Resume game' : 'Pause game'}
              title={gameState.status === 'paused' ? 'Resume' : 'Pause'}
            >
              {gameState.status === 'paused' ? <Play size={22} /> : <Pause size={22} />}
            </button>
          )}
        </div>
      </header>

      <main className="ctr-main" role="main">
        <div className="ctr-board-col">
          <div className="ctr-stage-wrapper">
            <div className="ctr-hud-left">Level {gameState.level}</div>
            <div className="ctr-score-ribbon" aria-label={`Score ${gameState.score}`}>
              {gameState.score}
            </div>
            <div className="ctr-hud-right" aria-label={`${gameState.hearts} chances left`}>
              {Array.from({ length: gameState.maxHearts }, (_, i) => (
                <Heart
                  key={i}
                  size={15}
                  fill={i < gameState.hearts ? '#EF4444' : 'transparent'}
                  color={i < gameState.hearts ? '#EF4444' : '#94A3B8'}
                  style={{ display: 'inline-block', verticalAlign: 'middle', marginLeft: i === 0 ? 0 : 2 }}
                />
              ))}
            </div>

            <CrossCanvasBoard gameState={gameState} onHop={triggerHop} />

            {/* Start Overlay */}
            {gameState.status === 'ready' && (
              <div className="ctr-overlay">
                <div className="ctr-overlay-card">
                  <MascotIcon size={56} />
                  <h2 style={{ fontSize: '1.45rem', fontWeight: 900 }}>Cross The Road</h2>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                    Hop safely onto moving river logs and cross between colourful street traffic to reach the Finish Meadow!
                  </p>
                  <button type="button" className="ctr-btn ctr-btn-blue" onClick={handleStartGame} style={{ width: '100%' }}>
                    <Play size={20} />
                    <span>Start Hopping</span>
                  </button>
                </div>
              </div>
            )}

            {/* Pause Overlay */}
            {gameState.status === 'paused' && (
              <div className="ctr-overlay">
                <div className="ctr-overlay-card">
                  <h2 style={{ fontSize: '1.45rem', fontWeight: 900 }}>Game Paused</h2>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                    Take a quick breather whenever you like.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', width: '100%' }}>
                    <button type="button" className="ctr-btn ctr-btn-primary" onClick={handleTogglePause}>
                      <Play size={20} />
                      <span>Resume</span>
                    </button>
                    <button type="button" className="ctr-btn ctr-btn-outline" onClick={handleStartGame}>
                      <RotateCcw size={18} />
                      <span>Restart Level 1</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Level Clear Overlay */}
            {gameState.status === 'level_clear' && (
              <div className="ctr-overlay">
                <div className="ctr-overlay-card">
                  <Sparkles size={42} color="#F4B840" />
                  <h2 style={{ fontSize: '1.45rem', fontWeight: 900 }}>Level {gameState.level} Clear!</h2>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    Wonderful timing! Score: <strong>{gameState.score}</strong>
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', width: '100%' }}>
                    <button type="button" className="ctr-btn ctr-btn-primary" onClick={handleNextLevel}>
                      <span>Continue to Level {gameState.level + 1}</span>
                      <ArrowRight size={20} />
                    </button>
                    <button
                      type="button"
                      className="ctr-btn ctr-btn-outline"
                      onClick={() => void reportSessionToBackend(gameState)}
                    >
                      <span>Save Session Score</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Gentle Session Summary / Game Over Overlay */}
            {gameState.status === 'game_over' && (
              <div className="ctr-overlay">
                <div className="ctr-overlay-card">
                  <MascotIcon size={50} />
                  <h2 style={{ fontSize: '1.45rem', fontWeight: 900 }}>Great Crossing Today!</h2>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    You reached <strong>Level {gameState.level}</strong> with a score of <strong>{gameState.score}</strong>.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', width: '100%' }}>
                    <button type="button" className="ctr-btn ctr-btn-blue" onClick={handleStartGame}>
                      <RotateCcw size={20} />
                      <span>Play Again</span>
                    </button>
                    <a href="/app" target="_top" className="ctr-btn ctr-btn-outline" style={{ textDecoration: 'none' }}>
                      <ArrowLeft size={18} />
                      <span>Back to Games Hub</span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="ctr-controls-col" aria-label="Game controls and status">
          {gameState.feedbackBanner && (
            <div className="ctr-tip-banner" role="status" aria-live="polite">
              {gameState.feedbackBanner}
            </div>
          )}

          <div className="ctr-controls-card">
            {/* Large Tactile D-Pad for Desktop / Tablet / Touch */}
            <div className="ctr-dpad" aria-label="Hop directional controls">
              <button
                type="button"
                className="ctr-dpad-btn up"
                onClick={() => triggerHop('up')}
                aria-label="Hop forward"
              >
                <ArrowUp size={26} />
              </button>
              <button
                type="button"
                className="ctr-dpad-btn left"
                onClick={() => triggerHop('left')}
                aria-label="Hop left"
              >
                <ArrowLeft size={24} />
              </button>
              <button
                type="button"
                className="ctr-dpad-btn down"
                onClick={() => triggerHop('down')}
                aria-label="Hop backward"
              >
                <ArrowDown size={24} />
              </button>
              <button
                type="button"
                className="ctr-dpad-btn right"
                onClick={() => triggerHop('right')}
                aria-label="Hop right"
              >
                <ArrowRight size={24} />
              </button>
            </div>

            <p className="ctr-controls-help" style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-dim)', textAlign: 'center', lineHeight: 1.4 }}>
              Tap the board, swipe, or use <strong>Arrow Keys</strong> / D-pad to hop safely across logs and lanes.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default App;
