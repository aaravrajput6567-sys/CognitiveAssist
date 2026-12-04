import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { WordGridBoard } from './components/WordGridBoard.tsx';
import { WordSearchIcon } from './components/WordSearchIcon.tsx';
import {
  generateWordSearchPuzzle,
  matchWordFromSelection,
} from './engine/wordGridGenerator.ts';
import { soundService } from './services/soundService.ts';
import type { GridCellPos, WordSearchPuzzle } from './types/game.ts';

const PUZZLES_PER_ROUND = 4;

export const App: React.FC = () => {
  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
  const [isDarkTheme] = useState<boolean>(() => localStorage.getItem('ca_theme') === 'dark');
  const [muted, setMuted] = useState<boolean>(false);

  const [level, setLevel] = useState<number>(1);
  const [puzzleIdx, setPuzzleIdx] = useState<number>(0);
  const [puzzle, setPuzzle] = useState<WordSearchPuzzle>(() =>
    generateWordSearchPuzzle(1, 2026)
  );
  const [status, setStatus] = useState<'playing' | 'paused' | 'puzzle_clear' | 'round_complete'>(
    'playing'
  );
  const [hintCell, setHintCell] = useState<GridCellPos | null>(null);

  const [score, setScore] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);

  const roundStartRef = useRef<number>(Date.now());
  const lastFoundAtRef = useRef<number>(Date.now());
  const latenciesRef = useRef<number[]>([]);
  const reportedRef = useRef<boolean>(false);

  useEffect(() => {
    document.body.classList.toggle('dark-theme', isDarkTheme);
  }, [isDarkTheme]);

  const reportSession = useCallback(async (finalScore: number, totalHits: number, totalAttempts: number, totalHints: number, activeLvl: number) => {
    if (reportedRef.current) return;
    reportedRef.current = true;
    const accuracy =
      totalAttempts > 0 ? Math.min(100, Math.round((totalHits / totalAttempts) * 100)) : 100;
    const avgLatency =
      latenciesRef.current.length > 0
        ? Math.round(
            latenciesRef.current.reduce((a, b) => a + b, 0) / latenciesRef.current.length
          )
        : 1600;
    const durationSeconds = Math.max(5, Math.round((Date.now() - roundStartRef.current) / 1000));

    try {
      await fetch('/api/games/session/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 1,
          game_type: 'word_search',
          difficulty_level: activeLvl,
          score: finalScore,
          max_score: Math.max(finalScore, 100),
          duration_seconds: durationSeconds,
          accuracy_pct: accuracy,
          avg_reaction_ms: avgLatency,
          hints_used: totalHints,
          fatigue_score_avg: 16.0,
          adaptations_applied: Math.max(0, activeLvl - 1),
        }),
      });
    } catch {
      // Offline / standalone safe
    }
  }, []);

  const handleSelectCells = (cells: GridCellPos[]) => {
    if (status !== 'playing') return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const matched = matchWordFromSelection(puzzle, cells);
    if (!matched) return;

    const now = Date.now();
    latenciesRef.current.push(Math.min(12000, Math.max(250, now - lastFoundAtRef.current)));
    lastFoundAtRef.current = now;

    const updatedWords = puzzle.words.map((w) =>
      w.word === matched.word ? { ...w, found: true } : w
    );
    const updatedPuzzle: WordSearchPuzzle = { ...puzzle, words: updatedWords };
    setPuzzle(updatedPuzzle);
    setHintCell(null);

    const nextHits = hits + 1;
    const nextScore = score + 15;
    setHits(nextHits);
    setScore(nextScore);

    const allFound = updatedWords.every((w) => w.found);
    if (allFound) {
      soundService.playPuzzleComplete();
      if (puzzleIdx + 1 >= PUZZLES_PER_ROUND) {
        setStatus('round_complete');
        void reportSession(nextScore, nextHits, nextAttempts, hintsUsed, level);
      } else {
        setStatus('puzzle_clear');
      }
    } else {
      soundService.playWordFound();
    }
  };

  const handleNextPuzzle = () => {
    const nextIdx = puzzleIdx + 1;
    const nextLvl = level + 1;
    setPuzzleIdx(nextIdx);
    setLevel(nextLvl);
    setPuzzle(generateWordSearchPuzzle(nextLvl, Date.now() % 100000));
    setHintCell(null);
    setStatus('playing');
    lastFoundAtRef.current = Date.now();
  };

  const handleRestartRound = () => {
    reportedRef.current = false;
    roundStartRef.current = Date.now();
    lastFoundAtRef.current = Date.now();
    latenciesRef.current = [];
    setLevel(1);
    setPuzzleIdx(0);
    setScore(0);
    setHintsUsed(0);
    setAttempts(0);
    setHits(0);
    setHintCell(null);
    setPuzzle(generateWordSearchPuzzle(1, (Date.now() % 90000) + 17));
    setStatus('playing');
  };

  const handleHint = () => {
    const remaining = puzzle.words.find((w) => !w.found);
    if (!remaining) return;
    setHintCell(remaining.cells[0] ?? null);
    setHintsUsed((h) => h + 1);
  };

  const handleToggleSound = () => {
    const next = !muted;
    setMuted(next);
    soundService.setMuted(next);
  };

  const foundCount = puzzle.words.filter((w) => w.found).length;
  const progressPct = Math.round(
    ((puzzleIdx + foundCount / Math.max(1, puzzle.words.length)) / PUZZLES_PER_ROUND) * 100
  );

  return (
    <div className="ws-shell">
      <header className="ws-topbar" role="banner">
        <div className="ws-brand-group">
          {!isEmbedded && (
            <a href="/app" className="ws-pill-btn">
              <ArrowLeft size={17} />
              <span>Hub</span>
            </a>
          )}
          <div className="ws-icon-frame">
            <WordSearchIcon size={38} />
          </div>
          <div>
            <div className="ws-sublabel">Attention</div>
            <div className="ws-title">Word Search</div>
          </div>
        </div>

        <div className="ws-actions">
          <button
            type="button"
            className="ws-pill-btn"
            onClick={handleHint}
            disabled={status !== 'playing'}
            aria-label="Highlight starting letter hint"
          >
            <Lightbulb size={17} color="#D97706" />
            <span>Hint</span>
          </button>

          <button
            type="button"
            className="ws-pill-btn"
            onClick={handleToggleSound}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
          >
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>

          <button
            type="button"
            className="ws-circle-pause"
            onClick={() => setStatus((s) => (s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s))}
            aria-label={status === 'paused' ? 'Resume game' : 'Pause game'}
          >
            {status === 'paused' ? <Play size={20} /> : <Pause size={20} />}
          </button>
        </div>
      </header>

      {/* Orange Round Progress Strip */}
      <div className="ws-progress-track" aria-label={`Round progress ${progressPct}%`}>
        <div className="ws-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <main className="ws-main" role="main">
        <div className="ws-meta-row">
          <span className="ws-level-badge">
            Puzzle {puzzleIdx + 1} of {PUZZLES_PER_ROUND} • {puzzle.themeName}
          </span>
        </div>

        {/* Target Word Pills */}
        <div className="ws-words-row" aria-label="Target words to find">
          {puzzle.words.map((pw) => (
            <span
              key={pw.word}
              className={`ws-word-chip ${pw.found ? 'found' : ''}`}
              style={pw.found ? { backgroundColor: pw.color } : undefined}
            >
              {pw.word}
            </span>
          ))}
        </div>

        {/* Interactive Word Search Grid */}
        <WordGridBoard
          puzzle={puzzle}
          hintCell={hintCell}
          disabled={status !== 'playing'}
          onSelectCells={handleSelectCells}
        />

        <p className="ws-footer-hint">
          Drag across letters — or tap the first letter then the last letter — to highlight each word.
        </p>
      </main>

      {/* Pause Modal */}
      {status === 'paused' && (
        <div className="ws-overlay">
          <div className="ws-modal-card">
            <h2 style={{ fontSize: '1.45rem', fontWeight: 900 }}>Paused</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.94rem' }}>
              Take a gentle pause anytime you wish.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', width: '100%' }}>
              <button type="button" className="ws-btn ws-btn-primary" onClick={() => setStatus('playing')}>
                <Play size={19} />
                <span>Resume</span>
              </button>
              <button type="button" className="ws-btn ws-btn-outline" onClick={handleRestartRound}>
                <RotateCcw size={18} />
                <span>New Puzzles</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Puzzle Clear Modal */}
      {status === 'puzzle_clear' && (
        <div className="ws-overlay">
          <div className="ws-modal-card">
            <Sparkles size={44} color="#F4B840" />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900 }}>Puzzle {puzzleIdx + 1} Complete!</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.96rem' }}>
              You spotted all {puzzle.words.length} words cleanly!
            </p>
            <button type="button" className="ws-btn ws-btn-blue" onClick={handleNextPuzzle} style={{ width: '100%' }}>
              <span>Next Puzzle</span>
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Round Complete Modal */}
      {status === 'round_complete' && (
        <div className="ws-overlay">
          <div className="ws-modal-card">
            <WordSearchIcon size={54} />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900 }}>All Puzzles Complete!</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.96rem' }}>
              Great visual focus today! Total score: <strong>{score}</strong>
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', width: '100%' }}>
              <button type="button" className="ws-btn ws-btn-blue" onClick={handleRestartRound}>
                <RotateCcw size={19} />
                <span>Play Another Set</span>
              </button>
              <a href="/app" target="_top" className="ws-btn ws-btn-outline" style={{ textDecoration: 'none' }}>
                <ArrowLeft size={18} />
                <span>Back to Games Hub</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
