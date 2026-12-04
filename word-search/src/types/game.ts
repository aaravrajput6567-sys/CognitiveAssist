export interface GridCellPos {
  row: number;
  col: number;
}

export interface PlacedWord {
  word: string;
  cells: GridCellPos[];
  color: string;
  found: boolean;
}

export interface WordSearchPuzzle {
  level: number;
  seed: number;
  size: number;
  themeName: string;
  grid: string[][];
  words: PlacedWord[];
}
