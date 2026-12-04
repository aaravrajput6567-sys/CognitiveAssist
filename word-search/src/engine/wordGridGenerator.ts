import type { GridCellPos, PlacedWord, WordSearchPuzzle } from '../types/game.ts';
import { createPRNG } from './prng.ts';
import { HIGHLIGHT_COLORS, WORD_PACKS } from './wordBank.ts';

interface Direction {
  dr: number;
  dc: number;
}

const EASY_DIRS: Direction[] = [
  { dr: 0, dc: 1 }, // left -> right
  { dr: 1, dc: 0 }, // top -> bottom
];

const MEDIUM_DIRS: Direction[] = [
  { dr: 0, dc: 1 },
  { dr: 1, dc: 0 },
  { dr: 1, dc: 1 }, // diagonal down-right
];

const FULL_DIRS: Direction[] = [
  { dr: 0, dc: 1 },
  { dr: 1, dc: 0 },
  { dr: 1, dc: 1 },
  { dr: 1, dc: -1 },
  { dr: 0, dc: -1 },
  { dr: -1, dc: 0 },
];

const FILLER_ALPHABET = 'ABCDEFGHIKLMNOPRSTUWY';

export function getLevelConfig(level: number): {
  size: number;
  wordCount: number;
  directions: Direction[];
  useMediumWords: boolean;
} {
  if (level === 1) {
    return { size: 5, wordCount: 3, directions: EASY_DIRS, useMediumWords: false };
  }
  if (level === 2) {
    return { size: 5, wordCount: 4, directions: MEDIUM_DIRS, useMediumWords: false };
  }
  if (level === 3) {
    return { size: 6, wordCount: 4, directions: MEDIUM_DIRS, useMediumWords: true };
  }
  return { size: 7, wordCount: 5, directions: FULL_DIRS, useMediumWords: true };
}

function tryPlaceWord(
  grid: (string | null)[][],
  word: string,
  size: number,
  dirs: Direction[],
  rng: ReturnType<typeof createPRNG>
): GridCellPos[] | null {
  const candidates: Array<{ cells: GridCellPos[]; overlaps: number }> = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      for (const d of dirs) {
        const endR = r + d.dr * (word.length - 1);
        const endC = c + d.dc * (word.length - 1);
        if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

        let valid = true;
        let overlaps = 0;
        const cells: GridCellPos[] = [];

        for (let i = 0; i < word.length; i++) {
          const cr = r + d.dr * i;
          const cc = c + d.dc * i;
          const existing = grid[cr]![cc];
          if (existing !== null && existing !== word[i]) {
            valid = false;
            break;
          }
          if (existing === word[i]) overlaps++;
          cells.push({ row: cr, col: cc });
        }

        if (valid) {
          candidates.push({ cells, overlaps });
        }
      }
    }
  }

  if (candidates.length === 0) return null;

  // Slightly prefer crossing words cleanly (just like TAG & EGG sharing G!)
  const crossing = candidates.filter((x) => x.overlaps > 0);
  const chosen = crossing.length > 0 && rng.next() < 0.72 ? rng.pick(crossing) : rng.pick(candidates);

  chosen.cells.forEach((pos, idx) => {
    grid[pos.row]![pos.col] = word[idx]!;
  });
  return chosen.cells;
}

export function generateWordSearchPuzzle(level: number, seed: number): WordSearchPuzzle {
  const rng = createPRNG(seed + level * 4999);
  const cfg = getLevelConfig(level);
  const pack = rng.pick(WORD_PACKS);

  const wordPool = cfg.useMediumWords
    ? [...pack.mediumWords.filter((w) => w.length <= cfg.size), ...pack.shortWords]
    : [...pack.shortWords];

  const chosenWords = rng.shuffle(wordPool).slice(0, cfg.wordCount + 2);
  const grid: (string | null)[][] = Array.from({ length: cfg.size }, () =>
    Array<string | null>(cfg.size).fill(null)
  );

  const placed: PlacedWord[] = [];
  for (const w of chosenWords) {
    if (placed.length >= cfg.wordCount) break;
    const cells = tryPlaceWord(grid, w, cfg.size, cfg.directions, rng);
    if (cells) {
      placed.push({
        word: w,
        cells,
        color: HIGHLIGHT_COLORS[placed.length % HIGHLIGHT_COLORS.length]!,
        found: false,
      });
    }
  }

  // Fill remaining cells cleanly with readable uppercase letters
  const filledGrid: string[][] = grid.map((row) =>
    row.map((ch) => ch ?? FILLER_ALPHABET[rng.int(0, FILLER_ALPHABET.length - 1)]!)
  );

  return {
    level,
    seed,
    size: cfg.size,
    themeName: pack.themeName,
    grid: filledGrid,
    words: placed,
  };
}

/**
 * Snaps any (start -> end) drag or tap pair to the closest valid 8-way straight line.
 */
export function resolveStraightLineCells(
  start: GridCellPos,
  end: GridCellPos,
  gridSize: number
): GridCellPos[] {
  const drRaw = end.row - start.row;
  const dcRaw = end.col - start.col;

  if (drRaw === 0 && dcRaw === 0) {
    return [start];
  }

  const absR = Math.abs(drRaw);
  const absC = Math.abs(dcRaw);

  let stepR = 0;
  let stepC = 0;
  let steps = 0;

  // Snap smoothly to horizontal, vertical, or 45-degree diagonal
  if (absR > absC * 2) {
    stepR = Math.sign(drRaw);
    stepC = 0;
    steps = absR;
  } else if (absC > absR * 2) {
    stepR = 0;
    stepC = Math.sign(dcRaw);
    steps = absC;
  } else {
    stepR = Math.sign(drRaw);
    stepC = Math.sign(dcRaw);
    steps = Math.max(absR, absC);
  }

  const cells: GridCellPos[] = [];
  for (let i = 0; i <= steps; i++) {
    const r = start.row + stepR * i;
    const c = start.col + stepC * i;
    if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) break;
    cells.push({ row: r, col: c });
  }
  return cells;
}

export function matchWordFromSelection(
  puzzle: WordSearchPuzzle,
  selectedCells: readonly GridCellPos[]
): PlacedWord | null {
  if (selectedCells.length < 2) return null;

  const forward = selectedCells.map((p) => puzzle.grid[p.row]![p.col]!).join('');
  const backward = [...forward].reverse().join('');

  return (
    puzzle.words.find(
      (pw) =>
        !pw.found &&
        (pw.word === forward || pw.word === backward) &&
        pw.cells.length === selectedCells.length
    ) ?? null
  );
}
