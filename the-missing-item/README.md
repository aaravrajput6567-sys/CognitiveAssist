# The Missing Item (Research Prototype)

> Research prototype. Not a medical device. Not for diagnosis or treatment.

## Why This Design

The game asks the patient to remember who said what (source memory) and to combine several clues despite interference. It is a research task, not a validated measure, and no claim about brain regions or real-world benefit is made anywhere.

---

## Running Locally

```bash
npm install
npm run dev        # Start development server
npm test           # Run Vitest unit test suite
npm run build      # Typecheck & bundle to dist/
npm run simulate   # Run 24-session synthetic learner simulation
```

---

## Difficulty & Scoring Formulas

All constants are documented in `src/config/difficultyConfig.ts`.

### Parametric Scaling (`delta` in `[0, 1]`, initial `0.3`)
- **NPCs**: `n = 2 + round(3 * delta)` (`2..5`)
- **Hiding spots**: `4 + round(4 * delta)` (`4..8`)
- **Irrelevant chatty sentences per NPC**: `round(2 * delta)` (`0..2`)
- **Retention delay (seconds)**: `10 + round(80 * delta)` (`10..90`, hidden)
- **Foil statements at recognition**: `1 + round(3 * delta)` (`1..4`)
- **Adjacent clues**: enabled when `delta >= 0.6`

### Per-Trial Scoring
- `A = 1` if final spot matches target spot, else `0`
- `C =` fraction of recognition statements classified correctly (true clues heard + foils rejected)
- `S =` fraction of true clues attributed to the correct NPC
- `q_i = 0.4 * A + 0.3 * C + 0.3 * S`
- `n_err_i =` number of foil statements endorsed as heard (intrusions)
- `phi(lambda_i) = exp(-gamma * max(0, (lambda_i - lambda_ref) / lambda_ref))` (`gamma = 0.5`)
- `s_i = clip_[0,1]( q_i * phi(lambda_i) - kappa * n_err_i - eta * h_i / 3 )` (`kappa = 0.10`, `eta = 0.05`)

### Session Update
- `CT_k = mean(s_i)`
- `CT~_k = rho * CT_k + (1 - rho) * CT~_{k-1}` (`rho = 0.6`; first session `CT~_1 = CT_1`)
- `CT* = 0.80`, `alpha_plus = 0.30` (`CT~ > CT*`), `alpha_minus = 0.60` (`CT~ < CT*`)
- `Delta_k = clip(alpha_pm * (CT~_k - CT*), -0.15, +0.15)`
- `delta_{k+1} = clip_[0,1]( delta_k + Delta_k - 0.05 * distress_k )` (`distress_k = 1` if support rules fired in `> 30%` of trials)

---

## Customizing Items, Hiding Spots, NPCs & Languages

1. **Items**: Add entries to `MISSING_ITEMS` in `src/config/worldConfig.ts` (avoid medication or safety-critical items) and add a matching icon in `src/components/svg/ItemIconSvg.tsx`.
2. **Hiding Spots**: Add entries to `HIDING_SPOTS` in `src/config/worldConfig.ts` with a unique `room`, `properties`, `adjacentTo` landmark, and `svgX` / `svgY` coordinates inside `src/components/svg/HouseMapSvg.tsx`.
3. **NPCs**: Add characters to `NPCS` in `src/config/worldConfig.ts` with both a distinct `color` and `shape` (`circle | square | triangle | diamond | star`).
4. **Languages**: Extend the `locale` option in `src/types/session.ts` and `src/components/caregiver/CaregiverPortal.tsx`, and map localized string templates in `src/config/chatterTemplates.ts` and `src/services/messageService.ts`.
