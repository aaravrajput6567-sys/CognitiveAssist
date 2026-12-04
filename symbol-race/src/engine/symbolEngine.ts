import type { EvalResult, ExpectedAction, SymbolColor, SymbolKind, SymbolToken } from '../types/game.ts';
import { createPRNG } from './prng.ts';

export const NO_GO_HOLD_MS = 1850;
export const TOKENS_PER_ROUND = 20;

/**
 * Computes expected action from Symbol Race rules:
 * - Solid Circle -> side of matching color (orange = left, blue = right)
 * - Left Arrow   -> left side (regardless of color)
 * - Right Arrow  -> right side (regardless of color)
 * - Cross (X)    -> hold (do not touch)
 */
export function getExpectedAction(token: Pick<SymbolToken, 'kind' | 'color'>): ExpectedAction {
  switch (token.kind) {
    case 'circle':
      return token.color === 'orange' ? 'left' : 'right';
    case 'arrow_left':
      return 'left';
    case 'arrow_right':
      return 'right';
    case 'cross':
      return 'hold';
  }
}

export function evaluateResponse(
  token: Pick<SymbolToken, 'kind' | 'color'>,
  playerAction: ExpectedAction
): EvalResult {
  const expected = getExpectedAction(token);
  const correct = playerAction === expected;

  if (correct) {
    return {
      correct: true,
      expectedAction: expected,
      feedbackText: expected === 'hold' ? 'Great restraint!' : 'Nice move!',
      pointsAwarded: 10,
    };
  }

  if (expected === 'hold') {
    return {
      correct: false,
      expectedAction: expected,
      feedbackText: 'Hold steady — let ✕ pass untouched!',
      pointsAwarded: 0,
    };
  }

  const ruleHint =
    token.kind === 'circle'
      ? `Match colour: ${token.color === 'orange' ? 'Orange = Left' : 'Blue = Right'}`
      : token.kind === 'arrow_left'
      ? 'Left arrow always goes Left!'
      : 'Right arrow always goes Right!';

  return {
    correct: false,
    expectedAction: expected,
    feedbackText: ruleHint,
    pointsAwarded: 0,
  };
}

/**
 * Generates a balanced stream of Symbol Race tokens:
 * Starts gently, then mixes congruent and incongruent colour-arrow trials plus ~20% No-Go Crosses.
 */
export function generateSymbolQueue(
  count: number,
  seed: number,
  level = 1
): SymbolToken[] {
  const rng = createPRNG(seed + level * 1013);
  const colors: SymbolColor[] = ['orange', 'blue'];
  const tokens: SymbolToken[] = [];

  for (let i = 0; i < count; i++) {
    const roll = rng.next();
    let kind: SymbolKind;
    let color: SymbolColor = rng.pick(colors);

    if (i < 2) {
      // Friendly warm-up first 2 tokens
      kind = 'circle';
    } else if (roll < 0.22) {
      kind = 'cross';
    } else if (roll < 0.5) {
      kind = 'circle';
    } else if (roll < 0.75) {
      kind = 'arrow_left';
      // Encourage incongruent colour-direction stroop challenge as trials progress
      color = level >= 2 || rng.next() < 0.6 ? 'blue' : 'orange';
    } else {
      kind = 'arrow_right';
      color = level >= 2 || rng.next() < 0.6 ? 'orange' : 'blue';
    }

    tokens.push({
      id: `tok_${level}_${i}_${seed}`,
      kind,
      color,
    });
  }

  return tokens;
}
