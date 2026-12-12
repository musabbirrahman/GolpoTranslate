# GolpoTranslate — Pilot 1: Controlled Real-World Literary Translation Evaluation

**Milestone Status:** Complete (`Phases 0–5` Executed Under Frozen `PPH-3` Codebase)  
**Baseline State:** `PPH-3 — Final Targeted Verification` (`212/212` unit tests passing, zero code/prompt/glossary modifications)  
**Corpus Option:** Authorized **Option B** — Five Newly Authored Unseen English Literary Manuscripts (`9,245` words, `269` prose paragraphs, `16` scene breaks, `21` Stage 3 chunks)  
**Overall Corpus Weighted Score:** **92.4 / 100** | **Average Human Editing Effort (Dimension J):** **4.3 / 5** (`90.7%` paragraphs publication-ready without edit)

---

## 1. Complete Artifact Directory Structure (`Pilot-1/`)

### A. Final Consolidated Report (`Pilot-1/reports/`)
- [`Pilot-1/reports/Pilot-1-Final-Evaluation-Report.md`](./reports/Pilot-1-Final-Evaluation-Report.md) — **15-Section Consolidated Evaluation Report** covering Executive Summary, Baseline Verification, Corpus Overview, Execution Summary, Story-by-Story Results, Cross-Story Quantitative Matrix, PPH-1/PPH-2/PPH-3 Hardening Verifications, Defect Analysis, Stage-by-Stage Performance, Human Editing Effort Assessment, Publication Readiness Verdict, Ranked Post-Pilot Recommendations, and Methodological Limitations.

### B. Unseen English Source Corpus (`Pilot-1/corpus/`)
1. [`Pilot-1/corpus/story-01-original.md`](./corpus/story-01-original.md) — ***The Apricot Pit*** (Literary Fiction | `1,843` words | `51` paragraphs | `3` scene breaks)
2. [`Pilot-1/corpus/story-02-original.md`](./corpus/story-02-original.md) — ***The Third Carbon at Curzon Lane*** (Mystery / Suspense | `1,806` words | `55` paragraphs | `3` scene breaks)
3. [`Pilot-1/corpus/story-03-original.md`](./corpus/story-03-original.md) — ***Muted Microphone*** (Contemporary Fiction | `1,848` words | `57` paragraphs | `3` scene breaks)
4. [`Pilot-1/corpus/story-04-original.md`](./corpus/story-04-original.md) — ***The Indigo Measurer's Chain*** (Historical Fiction | `1,829` words | `53` paragraphs | `3` scene breaks)
5. [`Pilot-1/corpus/story-05-original.md`](./corpus/story-05-original.md) — ***The Glass-Ringer of Veldtmere*** (Fantasy / Speculative Fiction | `1,919` words | `53` paragraphs | `4` scene breaks)

### C. Raw Bangla Translations (`Pilot-1/translations/`)
*(Includes full Stage 4 publication Bangla text with `---` scene breaks preserved, followed by paragraph-by-paragraph English vs. Stage 3 Draft vs. Stage 4 Literary Edit alignment)*
1. [`Pilot-1/translations/story-01-bangla.md`](./translations/story-01-bangla.md)
2. [`Pilot-1/translations/story-02-bangla.md`](./translations/story-02-bangla.md)
3. [`Pilot-1/translations/story-03-bangla.md`](./translations/story-03-bangla.md)
4. [`Pilot-1/translations/story-04-bangla.md`](./translations/story-04-bangla.md)
5. [`Pilot-1/translations/story-05-bangla.md`](./translations/story-05-bangla.md)

### D. Independent Story-by-Story Evaluations (`Pilot-1/evaluations/`)
1. [`Pilot-1/evaluations/story-01-evaluation.md`](./evaluations/story-01-evaluation.md) — **94.0 / 100** | Dimension J: **4.5 / 5** (`0 P0`, `0 P1`, `1 P2`, `2 P3`)
2. [`Pilot-1/evaluations/story-02-evaluation.md`](./evaluations/story-02-evaluation.md) — **90.0 / 100** | Dimension J: **4.0 / 5** (`0 P0`, `1 P1`, `3 P2`, `1 P3`)
3. [`Pilot-1/evaluations/story-03-evaluation.md`](./evaluations/story-03-evaluation.md) — **90.0 / 100** | Dimension J: **4.0 / 5** (`0 P0`, `2 P1`, `2 P2`, `1 P3`)
4. [`Pilot-1/evaluations/story-04-evaluation.md`](./evaluations/story-04-evaluation.md) — **93.0 / 100** | Dimension J: **4.5 / 5** (`0 P0`, `1 P1`, `2 P2`, `1 P3`)
5. [`Pilot-1/evaluations/story-05-evaluation.md`](./evaluations/story-05-evaluation.md) — **95.0 / 100** | Dimension J: **4.5 / 5** (`0 P0`, `0 P1`, `2 P2`, `2 P3` + Dedicated Section 9 Tests A, B, and C Verification)

### E. Stage Diagnostics & Isolated Fixtures (`Pilot-1/diagnostics/`)
- [`Pilot-1/diagnostics/story-01-diagnostics.json`](./diagnostics/story-01-diagnostics.json) — Full Stage 1–5 payloads, chunk boundaries, active terms, Stage 4 diffs, Stage 5 report, and `modelExecutionHistory` for Story 01.
- [`Pilot-1/diagnostics/story-02-diagnostics.json`](./diagnostics/story-02-diagnostics.json) — Full Stage 1–5 diagnostics for Story 02.
- [`Pilot-1/diagnostics/story-03-diagnostics.json`](./diagnostics/story-03-diagnostics.json) — Full Stage 1–5 diagnostics for Story 03.
- [`Pilot-1/diagnostics/story-04-diagnostics.json`](./diagnostics/story-04-diagnostics.json) — Full Stage 1–5 diagnostics for Story 04.
- [`Pilot-1/diagnostics/story-05-diagnostics.json`](./diagnostics/story-05-diagnostics.json) — Full Stage 1–5 diagnostics for Story 05.
- [`Pilot-1/diagnostics/ambiguous-legacy-glossary-fixture.json`](./diagnostics/ambiguous-legacy-glossary-fixture.json) — Pre-normalized legacy terminology entry fixture (`"cinder-quartz" -> "সিন্ডার-কোয়ার্টজ (আগ্নেয় স্ফটিক) কাঁচ-পাথর (তাপ-সংবেদনশীল)"`) for Section 9 Test B.
- [`Pilot-1/diagnostics/pph3-test-b-isolated-result.json`](./diagnostics/pph3-test-b-isolated-result.json) — Isolated post-Story-05 Stage 3 Chunk 1 execution output proving `0` parenthetical leaks from ambiguous multi-parenthetical legacy entries.
- [`Pilot-1/diagnostics/pilot-1-consolidated-metrics.md`](./diagnostics/pilot-1-consolidated-metrics.md) — Deterministic cross-story summary of stage calls, model usage, glossary extraction, and Stage 4 diffs.
- [`Pilot-1/diagnostics/run-pilot-1.ts`](./diagnostics/run-pilot-1.ts) — Read-only TypeScript execution harness invoking `/lib/gemini-service.ts` and `/lib/translation-State.ts` without modifying application code.

---

## 2. Summary Scorecard

| Story ID | Title | Genre | Words / Paras | Chunks | Weighted Score (`/100`) | Dim J (`/5`) | Defects (`P0/P1/P2/P3`) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Story 01** | *The Apricot Pit* | Literary Fiction | `1,843` / `51` | `4` | **94.0** | `4.5` | `0 / 0 / 1 / 2` |
| **Story 02** | *The Third Carbon at Curzon Lane* | Mystery / Suspense | `1,806` / `55` | `4` | **90.0** | `4.0` | `0 / 1 / 3 / 1` |
| **Story 03** | *Muted Microphone* | Contemporary Fiction | `1,848` / `57` | `5` | **90.0** | `4.0` | `0 / 2 / 2 / 1` |
| **Story 04** | *The Indigo Measurer's Chain* | Historical Fiction | `1,829` / `53` | `4` | **93.0** | `4.5` | `0 / 1 / 2 / 1` |
| **Story 05** | *The Glass-Ringer of Veldtmere* | Fantasy / Speculative | `1,919` / `53` | `4` | **95.0** | `4.5` | `0 / 0 / 2 / 2` |
| **Corpus Total / Mean** | **5 Unseen Stories** | **5 Genres** | **`9,245` / `269`** | **`21`** | **92.4 / 100** | **4.3 / 5** | **`0 / 4 / 10 / 7` (`21`)** |
