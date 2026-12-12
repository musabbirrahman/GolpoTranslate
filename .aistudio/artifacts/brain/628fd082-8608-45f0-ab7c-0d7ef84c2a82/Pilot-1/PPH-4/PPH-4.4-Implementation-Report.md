# GolpoTranslate — PPH-4.4 Implementation Report (Compound-Noun Boundary Enforcement)

- **Document ID:** `PPH-4.4-IMPLEMENTATION-REPORT-20261113`
- **Date:** 2026-11-13
- **Milestone:** PPH-4.4 ONLY — Compound-Noun Boundary Enforcement (Defect `D-03`)
- **Authorizing Documents:**
  - `GolpoTranslate-PPH4.4-Implementation-Plan.md` (Muse, 2026-11-13)
  - `GolpoTranslate-PPH4.4-Authorization.md` (Musabbir Rahman, Project Owner, 2026-11-13)
- **Status:** COMPLETED — Stopping after PPH-4.4 per §4 of Authorization

---

## 1. Executive Summary

PPH-4.4 (`Compound-Noun Boundary Enforcement`, Defect `D-03`) has been implemented across all three authorized defense layers without touching any out-of-scope milestone (`PPH-4.5`, `PPH-4.3`, `PPH-4.2`), frozen PPH-3 baseline archives, Set C manuscripts, or Protocol 3A evaluation harnesses:

1. **Layer 1 — Window-Scoped Glossary Filtering for Stage 4 (`lib/gemini-service.ts`):**
   - `runLiteraryEditingPass` no longer builds a single chapter-wide `memoryBlock` from the full `hydratedGlossary` before the window loop.
   - Inside `for (let wIdx = 0; wIdx < windows.length; wIdx++)`, each window now filters the glossary via `const windowFilteredGlossary = filterGlossaryForChunk(win.englishParagraphs, hydratedGlossary).activeTerms;`, builds that window's `memoryBlock` from `windowFilteredGlossary`, and passes `windowFilteredGlossary` to `lintChapterTerminology(windowPairs, windowFilteredGlossary)`.
   - `filterGlossaryForChunk` (`lib/terminology.ts`) excludes unmatched multi-word glossary compounds from `supplementalGlobalTerms` when they collide with a sibling compound in the chunk/window (even when `lockedByUser: true`), while preserving them whenever the exact compound (or a registered alias/plural form) actually occurs in the window.
   - `sanitizeStage4EditedParagraph` continues to receive the full `hydratedGlossary` so ungrounded glossary injections of terms excluded from a window's prompt are caught and reverted.
2. **Layer 2 — Sibling Compound Collision Detection + Prompt Injection (`lib/terminology.ts` & `lib/gemini-service.ts`):**
   - Implemented and exported `detectSiblingCompoundCollisions(englishInput, glossary)` in `lib/terminology.ts`.
   - Added module-private `buildCompoundNounBoundaryPromptBlock(englishParagraphs, glossary)` in `lib/gemini-service.ts` and wired it into both `translateChunkFaithfully` (Stage 3) and `runLiteraryEditingPass` (Stage 4), injecting `[COMPOUND-NOUN HEADWORD BOUNDARY RULE]` only when sibling compounds sharing a modifier with a different headword are detected.
3. **Layer 3 — Target-Side Ungrounded Glossary Injection Guard + Stage 4 Auto-Revert (`lib/terminology.ts` & `lib/gemini-service.ts`):**
   - Implemented and exported `findUngroundedGlossaryInjections` (`code: 'compound_headword_bleed'`, `classification: 'definite_violation'`, `severity: 'high'`) and wired it into Pass 3 of `lintParagraphTerminology`.
   - Extended `sanitizeStage4EditedParagraph` (`lib/gemini-service.ts`) so that if a Stage 4 candidate introduces `compound_headword_bleed` not present in the Stage 3 draft, `sanitizeStage4EditedParagraph` rejects the Stage 4 corruption and restores Stage 3's faithful rendering.

Also completed Task 1 prior to PPH-4.4: appended `GolpoTranslate-PPH4.1-Correction-Addendum-20261113.md` verbatim to `Pilot-1/PPH-4/PPH-4.1-Implementation-Report.md` without editing the original text.

---

## 2. Files Changed & Pre/Post SHA-256 Manifest

### 2.1 Modified Workspace Files (Exactly 3 Files)

| File Path | Pre-PPH-4.4 (Post-PPH-4.1) SHA-256 | Post-PPH-4.4 SHA-256 | Post-PPH-4.4 Bytes | Summary of Changes |
|---|---|---|---:|---|
| `lib/terminology.ts` | `2586f0fabb0b5f66c1ea226d15e227b77fa47efe4fce025ecaa9f6e9eea2dc3f` | `3bf825c3ed51de67ab189610f5be9e611fffd52270a09d30c9d6d86db3b35dc3` | `455,844` | Added `SiblingCompoundCollision`, `detectSiblingCompoundCollisions`, `findUngroundedGlossaryInjections` (`code: 'compound_headword_bleed'`), alias support in `findEnglishTermOccurrences`, and sibling-collision exclusion in `filterGlossaryForChunk`. |
| `lib/gemini-service.ts` | `2b73cd555e07df2a52c068a11f920f755f1405243f8e0d7c6d33d2e717fdee0d` | `dc6ca6408d9b479b41c72a5b20aa7040a631c7836fd46c3b689a633b74db63ec` | `226,243` | Added `buildCompoundNounBoundaryPromptBlock` (wired into Stage 3 and Stage 4), per-window `windowFilteredGlossary` in `runLiteraryEditingPass`, and `compound_headword_bleed` auto-revert in `sanitizeStage4EditedParagraph`. |
| `lib/terminology.test.ts` | `3debfee756e31aec1484525b62fc96a6fe853008c1565259dcff025eeee10c36` | `8588cf15985e2b11b0807f3a5ba2fdeeed8c4d5736358c30a03f5fd42522e30f` | `836,633` | Added deterministic unit tests `T-4.4-01`, `T-4.4-02`, and `T-4.4-03` (including B-SPEC `B-4.4-P1..P2` and `B-4.4-N1..N3` checks). |

### 2.2 Unmodified Workspace Files & Frozen PPH-3 Archive Verification

All other tracked source/configuration files and the frozen PPH-3 archive (`Pilot-1/PPH-4/baselines/pph3-frozen-files/`) remain completely untouched (`0` bytes changed):

| Unmodified File Path | Verified SHA-256 | Status |
|---|---|---|
| `lib/types.ts` | `6341e8daadaab90aeb4e669dc9960846807554be0578a8952266144ab015bb23` | UNCHANGED (matches PPH-3 & PPH-4.1) |
| `lib/chunker.ts` | `741e899c19474fdaf8bdbd863f88df9c90c0093e432ae10103688d187ef65703` | UNCHANGED |
| `lib/chunker.test.ts` | `8fc07bc4cecbd423c882282ce0d3d1276907daea3fe32ebc45e21b48c144c31f` | UNCHANGED |
| `app/api/translate/route.ts` | `317c547e3dc559b3b0ca3855f4a3c0b1dca9e138089e42b2726adfe35bb6fbe8` | UNCHANGED |
| `package.json` | `be1a944c0337bc5d06f9c815f7a13911565d502bfe1c64211f4db6dd1b5a88df` | UNCHANGED |
| `tsconfig.json` | `68015f80f40f7f7523e2575b8ddac5f410455a3a9148da9a037df33ed7193c8d` | UNCHANGED |
| `next.config.ts` | `f850c0166355ee9c296bdf04a6c0f2a598b70550e0d62ff3c8f758a17a325e85` | UNCHANGED |
| `Pilot-1/PPH-4/baselines/pph3-frozen-files/*` | All 11 archived files + `SHA256SUMS.txt` | UNTOUCHED |

---

## 3. Test Execution & Verification Summary

### 3.1 Pre-Change vs. Post-Change Test Counts

| Test Suite / Subset | Pre-PPH-4.4 Result | Post-PPH-4.4 Result | Status |
|---|---:|---:|---|
| Legacy Regression Suite (`lib/chunker.test.ts` [36] + `lib/terminology.test.ts` [176]) | `212 / 212` PASS | `212 / 212` PASS | PASS (`0` regressions) |
| PPH-4.1 Deterministic Tests (`T-4.1-01` .. `T-4.1-04`) | `4 / 4` PASS | `4 / 4` PASS | PASS (`0` regressions) |
| PPH-4.4 Deterministic Tests (`T-4.4-01` .. `T-4.4-03`) | `0 / 3` PASS (fail-before) | `3 / 3` PASS (pass-after) | PASS |
| **Total Active Deterministic Unit Test Suite** | **`216 / 216` PASS** | **`219 / 219` PASS** | **100% PASS (`0` failures)** |
| `compile_applet` & `lint_applet` | PASS | PASS | Clean (`0` errors, `0` warnings) |

### 3.2 Fail-Before / Pass-After Evidence for `T-4.4-01` .. `T-4.4-03`

| Test ID | Defect Anchor | Fail-Before (Post-PPH-4.1 Code) | Pass-After (Post-PPH-4.4 Code) |
|---|---|---|---|
| `T-4.4-01` | `D-03`, `story-02 [P11, P41]` | `hasDetectSiblingCompoundCollisions: false`; `lintParagraphTerminology` returned `0` findings on `[P11]` and `[P41]` when `"টিম্বার ট্রাস্টের"` was substituted for `"Sylhet timber lease"` and `"timber brokerage"`. | `detectSiblingCompoundCollisions` returns `2` collisions (`"Sylhet timber lease"`, `"timber brokerage"`); `lintParagraphTerminology` flags both `[P11]` and `[P41]` with `code: 'compound_headword_bleed'`, `classification: 'definite_violation'`, `severity: 'high'`. |
| `T-4.4-02` | `D-03`, `story-02 [P11]` | `sanitizeStage4EditedParagraph` returned Stage 4's corrupted `"তোমার বাবা সিলেটের টিম্বার ট্রাস্টের কাগজের উল্টো পিঠে এটা সই করেছিলেন"` (`restores কাঠের ইজারার: false`). | `sanitizeStage4EditedParagraph` detects the newly introduced `compound_headword_bleed` finding on Stage 4's candidate and restores Stage 3's faithful `"তোমার বাবা সিলেটের কাঠের ইজারার কাগজের উল্টো পিঠে এটা সই করেছিলেন"`. |
| `T-4.4-03` | `D-03`, `story-02 [P01–P20]` vs. `[P30, P31, P48]` | `runLiteraryEditingPass` injected the full chapter `hydratedGlossary` (including `"timber trust -> টিম্বার ট্রাস্ট"`) into Window 1 (`[P01–P20]`) even though `"timber trust"` never occurs in `[P01–P20]`. | Window 1 (`[P01–P20]`) excludes `"timber trust -> টিম্বার ট্রাস্ট"` from `activeTerms` and injects `[COMPOUND-NOUN HEADWORD BOUNDARY RULE]` warning about `"Sylhet timber lease"`, while Window 2 (`[P21–P40]`, containing `[P30, P31]`) and Window 3 (`[P41–P48]`, containing `[P48]`) include `"timber trust -> টিম্বার ট্রাস্ট"`. |

### 3.3 B-SPEC Generalization Gate Verification (`B-4.4-P1..P2` & `B-4.4-N1..N3`)

Verified without hardcoding any B-SPEC nouns in production `lib/*` files (`grep -rnE "deriveBaseMotifFromNumberedTerm|salt pans|salt tariff|tea auctions|salt barge|Port Commissioners" lib/terminology.ts lib/gemini-service.ts` returns `0` matches):

| B-SPEC ID | Type | Scenario | Pre-PPH-4.4 | Post-PPH-4.4 |
|---|---|---|---|---|
| `B-4.4-P1` | Positive | Glossary `"salt syndicate -> সল্ট সিন্ডিকেট"` bleeding into `"salt pans"` / `"salt tariff"` | `0 / 1` (unflagged) | **PASS (`1` finding, `code: 'compound_headword_bleed'`)** |
| `B-4.4-P2` | Positive | Glossary `"Tea Board -> টি বোর্ড"` bleeding into `"tea auctions"` | `0 / 1` (unflagged) | **PASS (`1` finding, `code: 'compound_headword_bleed'`)** |
| `B-4.4-N1` | Negative | Registered alias `"Port Commissioners"` for `"Calcutta Port Commissioners -> ক্যালকাটা পোর্ট কমিশনার্স"` | `0` false positives | **PASS (`0` findings)** |
| `B-4.4-N2` | Negative | `"salt syndicate"` in glossary + accurately translated `"salt barge -> লবণের বজরা"` in the same paragraph | `0` false positives | **PASS (`0` findings)** |
| `B-4.4-N3` | Negative | Lone shared word `"salt"` in `"He sprinkled salt on the boiled potatoes"` → `"সে সেদ্ধ আলুতে লবণ ছিটিয়ে দিল"` with `"salt syndicate"` in glossary | `0` false positives | **PASS (`0` collisions, `0` findings)** |

---

## 4. Before / After Proof on `story-02 [P11]` and `story-02 [P41]`

### 4.1 `story-02 [P11]` (`"Sylhet timber lease"`)

- **English Source (`[P11]`):**
  > “Your father signed it on the back of the Sylhet timber lease,” Mr. Chatterjee said, laying his spectacle-case upon the blotter to keep the corner flat. “December of thirty-eight. Two months before he died. Look at the hand, Devdas. It is his own hand, only smaller, because he was trying to get all of it above the stamp.”
- **Stage 3 Faithful Draft (`[P11]`):**
  > “তোমার বাবা সিলেটের কাঠের ইজারার কাগজের উল্টো পিঠে এটা সই করেছিলেন,” চ্যাটার্জি সাহেব ব্লটারের কোণাটা চাপা দিয়ে রাখার জন্য তাঁর চশমার খাপটা তার ওপর রাখতে রাখতে বললেন। “আটত্রিশের ডিসেম্বরে। তাঁর মৃত্যুর দুই মাস আগে। হাতের লেখাটা দেখো, দেবদাস। এ তাঁর নিজেরই হাতের লেখা, শুধু একটু ছোট, কারণ তিনি স্ট্যাম্পের ওপরেরটুকু জায়গার মধ্যে পুরোটা আঁটিয়ে দেওয়ার চেষ্টা করছিলেন।”
- **Pre-PPH-4.4 Stage 4 Corrupted Output (`[P11]`):**
  > “তোমার বাবা সিলেটের টিম্বার ট্রাস্টের কাগজের উল্টো পিঠে এটা সই করেছিলেন,” ... *(Stage 4 overwrote `"সিলেটের কাঠের ইজারার"` with `"সিলেটের টিম্বার ট্রাস্টের"` because `"timber trust"` was injected globally into Window 1's Stage 4 prompt, and `sanitizeStage4EditedParagraph` did not detect target-side ungrounded glossary injections).*
- **Post-PPH-4.4 Result (`[P11]`):**
  1. **Layer 1:** `"timber trust -> টিম্বার ট্রাস্ট"` is excluded from Window 1 (`[P01–P20]`) `activeTerms`.
  2. **Layer 2:** `[COMPOUND-NOUN HEADWORD BOUNDARY RULE]` warns against substituting `"টিম্বার ট্রাস্ট"` for `"Sylhet timber lease"`.
  3. **Layer 3:** `lintParagraphTerminology` emits `term-lint-p10-term-timber-trust-bleed` (`code: 'compound_headword_bleed'`, `matchedEnglishText: "Sylhet timber lease"`, `detectedBanglaVariant: "টিম্বার ট্রাস্টের"`), and `sanitizeStage4EditedParagraph` deterministically rejects Stage 4's corruption and restores `"সিলেটের কাঠের ইজারার"`.

### 4.2 `story-02 [P41]` (`"timber brokerage"`)

- **English Source (`[P41]`):**
  > A blue blowfly came in from the courtyard, circled the inkstand twice, and settled on the corner of the blotting-pad. Neither of them brushed it off. Below, in the lane, a hand-cart went over the loose iron plate above the drain with the double clang it had made every afternoon since Devdas’s grandfather had bought the house out of the timber brokerage.
- **Pre-PPH-4.4 Corrupted Output (`[P41]`):**
  > ... দেবদাসের ঠাকুরদা টিম্বার ট্রাস্টের দালালি থেকে এই বাড়িটা কেনার পর থেকে রোজ দুপুরে যে শব্দটা হয়ে আসছে। *(`"timber brokerage"` was contaminated into `"টিম্বার ট্রাস্টের দালালি"` and passed `lintParagraphTerminology` with `0` findings).*
- **Post-PPH-4.4 Result (`[P41]`):**
  1. **Layer 2:** `detectSiblingCompoundCollisions` identifies `matchedSiblingPhrase: "timber brokerage"` (`sharedModifier: "timber"`, `glossaryHeadWord: "trust"`, `siblingHeadWord: "brokerage"`), and `buildCompoundNounBoundaryPromptBlock` injects `[COMPOUND-NOUN HEADWORD BOUNDARY RULE]` into both Stage 3 and Stage 4 (`Window 3 [P41–P48]`).
  2. **Layer 3:** `lintParagraphTerminology` flags the ungrounded `"টিম্বার ট্রাস্টের"` occurrence with `id: "term-lint-p40-term-timber-trust-bleed"`, `code: 'compound_headword_bleed'`, `classification: 'definite_violation'`, `severity: 'high'`, `matchedEnglishText: "timber brokerage"`, `detectedBanglaVariant: "টিম্বার ট্রাস্টের"`.

---

## 5. Deviations from Implementation Plan

- **None.** All three layers, touchpoints, function signatures, and unit tests (`T-4.4-01` .. `T-4.4-03`) were implemented strictly as specified in `GolpoTranslate-PPH4.4-Implementation-Plan.md`.
