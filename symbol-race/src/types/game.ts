export type SymbolColor = 'orange' | 'blue';

export type SymbolKind = 'circle' | 'arrow_left' | 'arrow_right' | 'cross';

export type ExpectedAction = 'left' | 'right' | 'hold';

export interface SymbolToken {
  id: string;
  kind: SymbolKind;
  color: SymbolColor;
}

export interface EvalResult {
  correct: boolean;
  expectedAction: ExpectedAction;
  feedbackText: string;
  pointsAwarded: number;
}
