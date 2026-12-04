import React, { useRef, useState } from 'react';
import { resolveStraightLineCells } from '../engine/wordGridGenerator.ts';
import type { GridCellPos, WordSearchPuzzle } from '../types/game.ts';

interface WordGridBoardProps {
  puzzle: WordSearchPuzzle;
  hintCell: GridCellPos | null;
  disabled?: boolean;
  onSelectCells: (cells: GridCellPos[]) => void;
}

export const WordGridBoard: React.FC<WordGridBoardProps> = ({
  puzzle,
  hintCell,
  disabled = false,
  onSelectCells,
}) => {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [dragStart, setDragStart] = useState<GridCellPos | null>(null);
  const [dragCurrent, setDragCurrent] = useState<GridCellPos | null>(null);
  const [tapAnchor, setTapAnchor] = useState<GridCellPos | null>(null);

  const getCellFromPoint = (clientX: number, clientY: number): GridCellPos | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const innerLeft = rect.left + 12;
    const innerTop = rect.top + 12;
    const innerW = rect.width - 24;
    const innerH = rect.height - 24;

    if (innerW <= 0 || innerH <= 0) return null;
    const col = Math.floor(((clientX - innerLeft) / innerW) * puzzle.size);
    const row = Math.floor(((clientY - innerTop) / innerH) * puzzle.size);

    if (row < 0 || row >= puzzle.size || col < 0 || col >= puzzle.size) return null;
    return { row, col };
  };

  const activeLine: GridCellPos[] =
    dragStart && dragCurrent
      ? resolveStraightLineCells(dragStart, dragCurrent, puzzle.size)
      : [];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const cell = getCellFromPoint(e.clientX, e.clientY);
    if (!cell) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic event errors in test env
    }
    setDragStart(cell);
    setDragCurrent(cell);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || !dragStart) return;
    const cell = getCellFromPoint(e.clientX, e.clientY);
    if (cell) {
      setDragCurrent(cell);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || !dragStart) return;
    const endCell = getCellFromPoint(e.clientX, e.clientY) ?? dragCurrent ?? dragStart;
    const line = resolveStraightLineCells(dragStart, endCell, puzzle.size);

    if (line.length >= 2) {
      // Complete drag gesture
      setTapAnchor(null);
      onSelectCells(line);
    } else {
      // Single tap -> support two-tap accessibility mode
      if (!tapAnchor) {
        setTapAnchor(dragStart);
      } else if (tapAnchor.row === dragStart.row && tapAnchor.col === dragStart.col) {
        setTapAnchor(null);
      } else {
        const twoTapLine = resolveStraightLineCells(tapAnchor, dragStart, puzzle.size);
        setTapAnchor(null);
        if (twoTapLine.length >= 2) {
          onSelectCells(twoTapLine);
        }
      }
    }

    setDragStart(null);
    setDragCurrent(null);
  };

  const renderCapsuleLine = (cells: readonly GridCellPos[], color: string, key: string, opacity = 0.8) => {
    if (cells.length === 0) return null;
    const first = cells[0]!;
    const last = cells[cells.length - 1]!;
    return (
      <line
        key={key}
        x1={first.col * 100 + 50}
        y1={first.row * 100 + 50}
        x2={last.col * 100 + 50}
        y2={last.row * 100 + 50}
        stroke={color}
        strokeWidth={74}
        strokeLinecap="round"
        opacity={opacity}
        style={{ mixBlendMode: 'multiply' }}
      />
    );
  };

  const fontSizeRem = puzzle.size <= 5 ? '2.05rem' : puzzle.size === 6 ? '1.75rem' : '1.48rem';

  return (
    <div
      ref={boardRef}
      className="ws-board-wrap"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      role="application"
      aria-label={`${puzzle.size} by ${puzzle.size} word search letter grid`}
    >
      {/* Translucent Highlight Capsules Layer */}
      <svg
        className="ws-svg-highlights"
        viewBox={`0 0 ${puzzle.size * 100} ${puzzle.size * 100}`}
        aria-hidden="true"
      >
        {puzzle.words
          .filter((w) => w.found)
          .map((w) => renderCapsuleLine(w.cells, w.color, w.word, 0.85))}

        {activeLine.length > 0 && renderCapsuleLine(activeLine, '#93C5FD', 'active-drag', 0.75)}
      </svg>

      {/* Crisp Letter Matrix */}
      <div
        className="ws-grid-cells"
        style={{
          gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${puzzle.size}, minmax(0, 1fr))`,
        }}
      >
        {puzzle.grid.map((rowArr, r) =>
          rowArr.map((letter, c) => {
            const isHint = hintCell?.row === r && hintCell?.col === c;
            const isTapStart = tapAnchor?.row === r && tapAnchor?.col === c;
            return (
              <button
                key={`${r}_${c}`}
                type="button"
                tabIndex={disabled ? -1 : 0}
                className={`ws-cell-btn ${isHint ? 'hinted' : ''} ${isTapStart ? 'tap-start' : ''}`.trim()}
                style={{ fontSize: fontSizeRem }}
                aria-label={`Row ${r + 1} Column ${c + 1} letter ${letter}`}
              >
                {letter}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
