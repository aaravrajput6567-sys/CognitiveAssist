# Story Weaver (Research Prototype)

> Research prototype. Not a medical device. Not for diagnosis or treatment.

## Why This Design

The patient helps build a short story by choosing details, then answers questions about it. It probes narrative encoding and retrieval and intrusion errors. Self-chosen details may be remembered better than storyteller-supplied ones (generation effect), so the app logs the `origin` (`"patient"` vs `"storyteller"`) separately for each detail. It is a research task, not a validated clinical measure, and **no claim about brain regions or real-world daily-life benefit is made anywhere**.

---

## How to Run

### 1. Offline / Client-Side Mode (Default)
```bash
cd story-weaver
npm install
npm run dev      # Start Vite dev server
npm test         # Run Vitest unit tests
npm run simulate # Run 24-session synthetic learner simulation
npm run build    # Production bundle (dist/)
```

### 2. Integrated with CognitiveAssist FastAPI (Optional LLM Proxy)
By default `llmMode` is **OFF** in Caregiver Settings (`PIN: 1234`), so all beats use verified templates completely offline. When enabled, `fastApiProxyProvider` calls `/api/story-weaver/realise` on CognitiveAssist's local FastAPI server (backed by `GEMINI_API_KEY` from `.env`). All protagonist names are replaced with neutral tokens (`FriendOne`, `FriendTwo`, ...) before sending, outputs must pass the deterministic **Critic Gate** within `<= 4s` (up to `K = 2` retries), and any timeout or validation rejection silently falls back to template sentences.

---

## Safety & Critic Gate Guarantees

- **Generator Owns All Facts**: The optional LLM never writes questions, options, foils, or scores.
- **Always-On Critic Gate** (`src/engine/criticGate.ts`) validates both templates and LLM outputs against:
  1. JSON schema (`{ sentences: [{ text, fact_ids }] }`)
  2. Exact `fact_ids` set coverage (no missing or extra facts)
  3. Verbatim fact values and proper-noun/number allowlist (rejects hallucinated names or entities)
  4. Theme allowlist & blocklist + negative tone rejection
  5. Flesch-Kincaid reading grade `<= 6.0` and beat max-word limit
  6. Zero memory-claiming second-person phrases (`"you remember..."`), zero questions, zero instructions/URLs

---

## Mathematical Formulas

All constants reside in `src/config/difficultyConfig.ts`.

### Difficulty Mapping ($\delta \in [0, 1]$, initial `0.3`)
- Beats per story: $B = 3 + \text{round}(4\delta)$ ($3..7$)
- Distinct characters: $1 + \text{round}(2\delta)$ ($1..3$)
- Max words per beat: $25 + \text{round}(15\delta)$
- Retention breather delay (hidden): $10 + \text{round}(80\delta)$ seconds
- Recognition statements: $4 + \text{round}(6\delta)$ (half foils; skipped-option foils enabled only when $\delta \ge 0.5$)
- Event Order task enabled when $\delta \ge 0.3$

### Trial & Session Scoring
- Detail recognition accuracy: $D = \frac{\text{true endorsed} + \text{foils rejected}}{\text{statements}}$
- Event order accuracy (when enabled): $O = \frac{\text{LCS}(\text{patient order}, \text{correct order})}{\text{events}}$
- Composite quality: $q_i = 0.7D + 0.3O$ if $O$ exists, else $D$
- Latency moderation: $\phi(\lambda_i) = \exp\bigl(-0.5 \cdot \max(0, \frac{\lambda_i - \lambda_{\text{ref}}}{\lambda_{\text{ref}}})\bigr)$
- Trial score: $s_i = \text{clip}_{[0,1]}\bigl(q_i \phi(\lambda_i) - 0.10 \cdot n_{\text{err},i} - 0.05 \cdot \frac{h_i}{3}\bigr)$
- Session CT score: $CT_k = \text{mean}(s_i)$, smoothed $\widetilde{CT}_k = 0.6 \cdot CT_k + 0.4 \cdot \widetilde{CT}_{k-1}$

### Asymmetric Difficulty Update
- $CT^* = 0.80$, $\alpha_+ = 0.30$ ($\widetilde{CT}_k > CT^*$), $\alpha_- = 0.60$ ($\widetilde{CT}_k < CT^*$)
- $\Delta_k = \text{clip}\bigl(\alpha_{\pm}(\widetilde{CT}_k - CT^*), -0.15, +0.15\bigr)$
- $\delta_{k+1} = \text{clip}_{[0,1]}\bigl(\delta_k + \Delta_k - 0.05 \cdot \text{distress}_k\bigr)$ where $\text{distress}_k = 1$ if support fired in $> 30\%$ of trials.

---

## Adding Skeletons, Pools, and Languages

1. Copy or extend `src/config/skeletons/enInSkeletons.ts` with a new locale pack (e.g. `hiInSkeletons.ts`).
2. Register the locale in `src/config/skeletons/index.ts`.
3. Every `choiceSlot.pool` should supply `>= 6` concrete, positive alternatives matching the theme allowlist.
4. Run `npm test` to automatically validate every beat and pool against the blocklist, Flesch-Kincaid grade, and Critic Gate across all `delta` values.
