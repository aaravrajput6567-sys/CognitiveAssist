import { describe, expect, it } from 'vitest';
import {
  evaluateResponse,
  generateSymbolQueue,
  getExpectedAction,
} from '../engine/symbolEngine.ts';

describe('Symbol Race Rule Engine & Queue Generator', () => {
  it('enforces colour-matching on solid circles and direction-override on arrows', () => {
    expect(getExpectedAction({ kind: 'circle', color: 'orange' })).toBe('left');
    expect(getExpectedAction({ kind: 'circle', color: 'blue' })).toBe('right');

    // Incongruent arrows follow direction regardless of colour
    expect(getExpectedAction({ kind: 'arrow_left', color: 'blue' })).toBe('left');
    expect(getExpectedAction({ kind: 'arrow_right', color: 'orange' })).toBe('right');

    // Cross obeys Go/No-Go hold
    expect(getExpectedAction({ kind: 'cross', color: 'orange' })).toBe('hold');
    expect(getExpectedAction({ kind: 'cross', color: 'blue' })).toBe('hold');
  });

  it('evaluates player actions cleanly with gentle rule hints on slips', () => {
    const circleOk = evaluateResponse({ kind: 'circle', color: 'orange' }, 'left');
    expect(circleOk.correct).toBe(true);
    expect(circleOk.pointsAwarded).toBe(10);

    const arrowSlip = evaluateResponse({ kind: 'arrow_left', color: 'blue' }, 'right');
    expect(arrowSlip.correct).toBe(false);
    expect(arrowSlip.pointsAwarded).toBe(0);
    expect(arrowSlip.feedbackText).toContain('Left arrow');

    const crossHold = evaluateResponse({ kind: 'cross', color: 'orange' }, 'hold');
    expect(crossHold.correct).toBe(true);

    const crossTouchSlip = evaluateResponse({ kind: 'cross', color: 'blue' }, 'left');
    expect(crossTouchSlip.correct).toBe(false);
  });

  it('generates deterministic streams mixing circles, arrows, and crosses', () => {
    const a = generateSymbolQueue(20, 42, 1);
    const b = generateSymbolQueue(20, 42, 1);
    expect(a).toEqual(b);
    expect(a.length).toBe(20);
    expect(a.some((t) => t.kind === 'cross')).toBe(true);
    expect(a.some((t) => t.kind === 'arrow_left' || t.kind === 'arrow_right')).toBe(true);
  });
});
