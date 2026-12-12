# PPH-4.3 Implementation Report — Directed Pronouns & Kinship (`D-04`, `D-05`, `D-06`, `D-23`)

**Date:** 14 November 2026  
**Milestone:** PPH-4.3 — Directed Pronouns & Kinship  
**Defects Addressed:** `D-04`, `D-05`, `D-06`, `D-23`  
**Tests Added:** `T-4.3-01` .. `T-4.3-05` (`5` new tests; suite total `234 / 234` passing)  
**B-SPEC Cases Verified:** `B-4.3-P1`..`P3` (`3/3` positive), `B-4.3-N1`..`N3` (`3/3` negative, `0` false positives)  
**Implemented by:** Argon (AI Studio)  
**Authorized by:** Musabbir Rahman (owner) & Muse (project lead), 14 November 2026  

---

## 1. Pre- and Post-Change SHA-256 Hashes & Byte Counts

All 10 tracked repository files were verified before and after PPH-4.3 implementation using `wc -c` and `sha256sum`:

| File | Role in PPH-4.3 | Pre-PPH-4.3 Bytes | Pre-PPH-4.3 SHA-256 | Post-PPH-4.3 Bytes | Post-PPH-4.3 SHA-256 | Status |
|---|---|---:|---|---:|---|---|
| `lib/types.ts` | Modified | 8,104 | `6341e8daadaab90aeb4e669dc9960846807554be0578a8952266144ab015bb23` | 9,144 | `2c45f913ed93d28d687a8f5f4a041ec80bb31a64d85466f5f0cc876aed7a3abd` | Modified |
| `lib/terminology.ts` | Modified | 509,512 | `5043aea5f6039726f0f33a19b0aeeb61ca9f0a317eb4071dc1035c3bf6d89019` | 595,042 | `86fd0d672b221ba3f44c2350a5b5a846a806740dcb0d379f1aefcbc81f8697a1` | Modified |
| `lib/gemini-service.ts` | Modified | 231,320 | `729da76c1ef7b3f10931c1c53424d00ed21b4e340234a1742a2b0f6e1f1576a9` | 257,013 | `6728294ca810cd23fb35851128e767781321a98b3d27e13ed2406d7ae0167880` | Modified |
| `lib/terminology.test.ts` | Modified | 870,832 | `2c1555f014d368d70f9f8b7a78f23258dd58b337597ef23328623ecd7213bf38` | 934,466 | `cf1e63f8147629a9e0cf82247f42164d20943c2a1e80e0bbbd602c1982fcaf59` | Modified |
| `lib/chunker.ts` | Unmodified | 49,987 | `741e899c19474fdaf8bdbd863f88df9c90c0093e432ae10103688d187ef65703` | 49,987 | `741e899c19474fdaf8bdbd863f88df9c90c0093e432ae10103688d187ef65703` | Unchanged |
| `lib/chunker.test.ts` | Unmodified | 75,281 | `8fc07bc4cecbd423c882282ce0d3d1276907daea3fe32ebc45e21b48c144c31f` | 75,281 | `8fc07bc4cecbd423c882282ce0d3d1276907daea3fe32ebc45e21b48c144c31f` | Unchanged |
| `app/api/translate/route.ts` | Unmodified | 5,225 | `317c547e3dc559b3b0ca3855f4a3c0b1dca9e138089e42b2726adfe35bb6fbe8` | 5,225 | `317c547e3dc559b3b0ca3855f4a3c0b1dca9e138089e42b2726adfe35bb6fbe8` | Unchanged |
| `package.json` | Unmodified | 999 | `be1a944c0337bc5d06f9c815f7a13911565d502bfe1c64211f4db6dd1b5a88df` | 999 | `be1a944c0337bc5d06f9c815f7a13911565d502bfe1c64211f4db6dd1b5a88df` | Unchanged |
| `tsconfig.json` | Unmodified | 658 | `68015f80f40f7f7523e2575b8ddac5f410455a3a9148da9a037df33ed7193c8d` | 658 | `68015f80f40f7f7523e2575b8ddac5f410455a3a9148da9a037df33ed7193c8d` | Unchanged |
| `next.config.ts` | Unmodified | 870 | `f850c0166355ee9c296bdf04a6c0f2a598b70550e0d62ff3c8f758a17a325e85` | 870 | `f850c0166355ee9c296bdf04a6c0f2a598b70550e0d62ff3c8f758a17a325e85` | Unchanged |

All 6 unmodified files and `Pilot-1/PPH-4/baselines/pph3-frozen-files/*` remain byte-for-byte identical to the pre-change baseline.

---

## 2. Fail-Before Verification (`0/5` Passing on Pre-PPH-4.3 Code)

Before modifying `lib/types.ts`, `lib/terminology.ts`, or `lib/gemini-service.ts`, the five new PPH-4.3 tests (`T-4.3-01`..`T-4.3-05`) were added to `lib/terminology.test.ts` and executed against the unmodified post-PPH-4.5 codebase:

```text
$ npx tsx --test --test-name-pattern="^T-4\.3-" lib/terminology.test.ts
TAP version 13
# Subtest: T-4.3-01: directed_dyad_pronoun_lock_zoya_tania (D-04 Stage 1 normalizer, contract provenance, and trigger grammar)
not ok 1 - T-4.3-01: directed_dyad_pronoun_lock_zoya_tania (D-04 Stage 1 normalizer, contract provenance, and trigger grammar)
  ---
  failureType: 'testCodeFailure'
  error: |-
    Expected values to be strictly equal:
    + actual - expected
    + 'undefined'
    - 'function'
  ...
# Subtest: T-4.3-02: stage4_prevents_cross_window_pronoun_split (D-04 integration on real Stage 4 window sequence + H4 cross-window continuity)
not ok 2 - T-4.3-02: stage4_prevents_cross_window_pronoun_split (D-04 integration on real Stage 4 window sequence + H4 cross-window continuity)
# Subtest: T-4.3-03: directed_pronoun_ledger_pranabesh_to_girish (D-05 + B-4.3-P2 + B-4.3-N2 + Gate 2a/2b & Corrections F1-F4, G1-G3, H1-H5, I1-I5)
not ok 3 - T-4.3-03: directed_pronoun_ledger_pranabesh_to_girish (D-05 + B-4.3-P2 + B-4.3-N2 + Gate 2a/2b & Corrections F1-F4, G1-G3, H1-H5, I1-I5)
# Subtest: T-4.3-04: kinship_and_vocative_name_preservation_sevren_tovan (D-06 + B-4.3-P3 + B-4.3-N3 + narrative/vocative split + scoped shifts + Stage 5 precedence)
not ok 4 - T-4.3-04: kinship_and_vocative_name_preservation_sevren_tovan (D-06 + B-4.3-P3 + B-4.3-N3 + narrative/vocative split + scoped shifts + Stage 5 precedence)
# Subtest: T-4.3-05: imperative_verb_register_signature_eso_vs_ay (D-23 + B-4.3-P1 + B-4.3-N1 + homograph guard + mixed-occurrence sanitizer)
not ok 5 - T-4.3-05: imperative_verb_register_signature_eso_vs_ay (D-23 + B-4.3-P1 + B-4.3-N1 + homograph guard + mixed-occurrence sanitizer)
1..5
# tests 5
# suites 0
# pass 0
# fail 5
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2073.475044
```

---

## 3. Summary of Changes by File

### 3.1 `lib/types.ts`
- Added `BanglaSecondPersonRegister` (`'আপনি' | 'তুমি' | 'তুই'`), `BanglaThirdPersonRegister` (`'তিনি' | 'সে' | 'ও'`), `DirectedRegisterAuthorityLevel` (`'A' | 'B' | 'C' | 'D' | 'E'`), `AttributionSource` (`'textual' | 'ledger' | 'continuity'`), `DirectedPairingGrade` (`'exact' | 'corroborated' | 'uncorroborated' | 'contradicted'`), and `DirectedAddressRule`.
- Extended `StoryContextProfile` with optional `directedAddressRules?: DirectedAddressRule[]` and `stage1ContractVersion?: string`.
- Extended `VerificationIssue` with optional `occurrenceIndex?: number`.
- Extended `TranslationProject` with optional `directedAddressRules?: DirectedAddressRule[]`.

### 3.2 `lib/terminology.ts`
- **`STAGE1_DIRECTED_REGISTER_CONTRACT_VERSION = 'directed-register-v1'`**: Explicit provenance marker distinguishing Stage 1 outputs produced under the preference-ordered alternatives contract (`Level B`) from legacy/unstamped slash strings (`Level D`, never enforceable).
- **`parseAndValidateAllowedShiftCondition` & `matchesAllowedShiftConditionInOccurrence`**: Closed literal `|` trigger grammar (case-insensitive word-boundary matching inside the current English quoted occurrence only; rejects regex metacharacters and empty alternatives fail-closed with `invalid_shift_condition`).
- **`extractQuotedDialogueSpans` & `extractDialogueSecondPersonRegisterSignatures`**: Occurrence-level quoted dialogue extractor (`"..."`, `'...'`, `“...”`, `‘...’`, min inner length 1) and 4-step Bangla 2nd-person pronoun + imperative/verb register signature extractor (`apni`, `tumi`, `tui`) with negative imperative multi-token units (`করো না`, `করিস না`, `করবেন না`, etc.) and mandatory homograph guards for `আয়`, `দে`, `কর`, `দিন`, `যান`, `খান`, `নাও`.
- **`validateChapterParagraphSequence`**: Enforces the 0-based dense contiguous single-chapter invariant (`paragraphs[i].index === i` for all `0 <= i < length`), rejecting non-zero starts, index gaps/reorders, duplicates, and multi-chapter concatenations (`continuity_sequence_invalid`).
- **`lintParagraphDirectedPronouns`**:
  - Enforces fallback provenance verification (`Corrections 1–4`): rejects `options.dyad.source === 'textual'`, missing/unknown `source`, unverified `source: 'ledger'` when `rules` has no unique enforceable lock (`Level A/B/C`), and `source: 'continuity'` unless derived from `chapterParagraphs[paragraph.index - 1]` with `sceneBreakAfter !== true` and turn-taking inversion (`prev.addressee -> prev.speaker`).
  - Splits cousin kinship handling into narrative (`narrative_kinship_bare_bhai` on non-quoted narrative text) and vocative (`vocative_kinship_bare_bhai` on vocative `"cousin"` inside quoted spans).
  - Detects vocative proper-name replacement by generic kinship (`vocative_name_replaced_by_kinship`) per occurrence with a deterministic `suggestedRepair`.
- **`buildChapterDialogueRegisterLedger`**: Enforces **Gate 2a** (`source === 'textual'` on both speaker and addressee required to form/promote a `Level C` lock from `>= 2` agreeing observations; `Level D` single observations remain in `evidenceRecord` only and never enter `enforceableLocks`).
- **`convertDialogueOccurrenceRegisterSpans`**: Closed 1-to-1 conversion table for pronouns, positive imperatives, and negative imperative units within a single quoted occurrence span.
- **Stage 1 & Stage 5 Integration**:
  - Extended `mergeStage1WindowResults` to merge `directedAddressRules` across Stage 1 windows.
  - Extended `mergeVerificationReportWithTerminologyLint` to resolve Stage 1 rules against `stage4RegisterLocks` (`Level A > Level B > Level C`, flagging `stage4_ledger_conflict` when a Stage 4 lock contradicts a Stage 1 `Level A/B` rule) and emit occurrence-indexed (`paragraphIndex` + `occurrenceIndex`) verification issues.

### 3.3 `lib/gemini-service.ts`
- **Stage 1 (`STAGE1_RESPONSE_SCHEMA`, `buildStage1WindowPrompt`, `analyzeStoryUnderstanding`, `normalizeCharacterDirectedRegisters`)**:
  - Added optional `directedAddressRules` to `STAGE1_RESPONSE_SCHEMA` and updated `buildStage1WindowPrompt` with the `PREFERENCE-ORDERED ALTERNATIVES` rule (`'directed-register-v1'`).
  - Implemented `normalizeCharacterDirectedRegisters` with corroboration checks against free-text `pronouns`/`relationships` (`pairing_contradicted` and `uncorroborated` handling) and contract-version gating (`Level B` when stamped with `'directed-register-v1'`, `Level D` when unstamped).
- **Stage 3 (`buildCrossChunkContinuityBlock`)**:
  - Added the `DIALOGUE REGISTER` 2nd-person section derived from `buildChapterDialogueRegisterLedger(priorTranslatedPairs, directedAddressRules)` while keeping the existing 3rd-person `PRONOUN CONTINUITY` section intact.
- **Stage 4 (`runLiteraryEditingPass`, `sanitizeStage4EditedParagraph`)**:
  - Added `Stage4CrossWindowLedger` across windows in `runLiteraryEditingPass`: records textually attributed single-register occurrences per window (`>= 2` agreeing observations with `0` conflicts), injects `[CROSS-WINDOW REGISTER ALIGNMENT]` (`Level A/B/C`) or `[CROSS-WINDOW REGISTER CONFLICT FLAG]` (when a `Level B` lock is contradicted and suspended to `Level E`), and passes `stage4CrossWindowLocks` to `sanitizeStage4EditedParagraph`.
  - Updated `sanitizeStage4EditedParagraph` with **Rule 4.3-S1** (reverts unauthorized Stage 4 register flips when the Stage 3 draft conformed to an active `Level A/B/C` rule), **Rule 4.3-S2** (aligns subsequent windows to an established cross-window lock under **Gate 1 + Gate 2b**), vocative proper-name restoration, and `register_alignment_uncertain` flag-only fallback when quote counts differ or conversion cannot deterministically align all tokens.

### 3.4 Where Each Caller Obtains `options.dyad` (`Addendum 1 §K.7` & `Corrections 1–4`)
- **`buildChapterDialogueRegisterLedger` (`lib/terminology.ts`)**: Does **not** pass `options.dyad`; it inspects each quoted occurrence using strictly textual speaker tags and textual vocatives/addressee tags (**Gate 2a**).
- **`sanitizeStage4EditedParagraph` (`lib/gemini-service.ts`)**: Passes `characters`, `chapterParagraphs`, and `diagnostics` without a hardcoded `options.dyad`; each occurrence resolves its speaker and addressee via textual attribution or a unique enforceable ledger lock (**Gate 1**: `textual` or `ledger` only; never `continuity`).
- **`mergeVerificationReportWithTerminologyLint` (`lib/terminology.ts`)**: Passes `characters` and `chapterParagraphs: params.paragraphs` to `lintParagraphDirectedPronouns`.
- **Direct unit test / diagnostic callers (`lib/terminology.test.ts`)**: When supplying `options.dyad`, must specify `source: 'ledger'` (verified unconditionally against `rules` for a unique `Level A/B/C` lock) or `source: 'continuity'` (verified against `chapterParagraphs[paragraph.index - 1]` with `sceneBreakAfter !== true` and turn-taking inversion).

---

## 4. Post-Change Test Suite Verification (`234 / 234` Passing)

```text
$ npx tsx --test lib/chunker.test.ts lib/terminology.test.ts
...
# Subtest: T-4.3-01: directed_dyad_pronoun_lock_zoya_tania (D-04 Stage 1 normalizer, contract provenance, and trigger grammar)
ok 230 - T-4.3-01: directed_dyad_pronoun_lock_zoya_tania (D-04 Stage 1 normalizer, contract provenance, and trigger grammar)
# Subtest: T-4.3-02: stage4_prevents_cross_window_pronoun_split (D-04 integration on real Stage 4 window sequence + H4 cross-window continuity)
ok 231 - T-4.3-02: stage4_prevents_cross_window_pronoun_split (D-04 integration on real Stage 4 window sequence + H4 cross-window continuity)
# Subtest: T-4.3-03: directed_pronoun_ledger_pranabesh_to_girish (D-05 + B-4.3-P2 + B-4.3-N2 + Gate 2a/2b & Corrections F1-F4, G1-G3, H1-H5, I1-I5)
ok 232 - T-4.3-03: directed_pronoun_ledger_pranabesh_to_girish (D-05 + B-4.3-P2 + B-4.3-N2 + Gate 2a/2b & Corrections F1-F4, G1-G3, H1-H5, I1-I5)
# Subtest: T-4.3-04: kinship_and_vocative_name_preservation_sevren_tovan (D-06 + B-4.3-P3 + B-4.3-N3 + narrative/vocative split + scoped shifts + Stage 5 precedence)
ok 233 - T-4.3-04: kinship_and_vocative_name_preservation_sevren_tovan (D-06 + B-4.3-P3 + B-4.3-N3 + narrative/vocative split + scoped shifts + Stage 5 precedence)
# Subtest: T-4.3-05: imperative_verb_register_signature_eso_vs_ay (D-23 + B-4.3-P1 + B-4.3-N1 + homograph guard + mixed-occurrence sanitizer)
ok 234 - T-4.3-05: imperative_verb_register_signature_eso_vs_ay (D-23 + B-4.3-P1 + B-4.3-N1 + homograph guard + mixed-occurrence sanitizer)
1..234
# tests 234
# suites 0
# pass 234
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3211.053947
```

---

## 5. B-SPEC Verification Summary (`3/3` Positive, `3/3` Negative)

| B-SPEC ID | Type | Embedded In | Scenario | Result |
|---|---|---|---|---|
| `B-4.3-P1` | Positive | `T-4.3-05` | `Master Harun -> Rafi = তুমি`: Stage 4 mutates `"ঠান্ডা বাটালিটা দাও তো, রাফি"` to `"ঠান্ডা বাটালিটা দে তো, রাফি"` $\rightarrow$ reverted to `"দাও তো, রাফি"`. | **PASS** |
| `B-4.3-P2` | Positive | `T-4.3-03` | `Sen -> Mrs. Chaudhurani = আপনি` established in Chunk 1 `[P09, P13]` $\rightarrow$ flags Chunk 3 `[P41]` drift to `"তুমি কি খামের ওপরের হাতের লেখাটা চিনতে পেরেছিলে, ম্যাডাম?"`. | **PASS** |
| `B-4.3-P3` | Positive | `T-4.3-04` | `Nadia -> Farhan = তুমি` with `lockedKinshipOrVocative = "ফারহান"`: vocative `"Farhan"` replaced by `"ভাই"` $\rightarrow$ flagged as `vocative_name_replaced_by_kinship` and repaired to `"ফারহান"`. | **PASS** |
| `B-4.3-N1` | Negative | `T-4.3-05` | `Clerk -> Babu Dey = আপনি`: `"খাতাটা দেখুন, বাবু দে... মাসিক আয় দিয়ে পৌরসভার করটুকুই কোনোমতে ওঠে।"` $\rightarrow$ `0` false positives (`বাবু দে`, `মাসিক আয়`, `করটুকুই` excluded by homograph guard). | **PASS (`0` FP)** |
| `B-4.3-N2` | Negative | `T-4.3-03` | Asymmetric dyad `Stationmaster -> Nitai = তুমি` (`[P14]`) and `Nitai -> Stationmaster = আপনি` (`[P15]`) $\rightarrow$ `0` false positives. | **PASS (`0` FP)** |
| `B-4.3-N3` | Negative | `T-4.3-04` | Intentional shift `Zamindar -> Bailiff = তুমি` with `allowedShiftCondition = "thief | get out"` on `[P38]` `"Get out of my courtyard, you thief!"` $\rightarrow$ `0` false positives on triggered occurrence, while non-triggered sibling occurrence in the same paragraph is still flagged. | **PASS (`0` FP)** |

Cumulative B-SPEC progress after PPH-4.3: **14/18 positive, 15/18 negative (29/36 total)**.

---

## 6. Set A Dialogue-Occurrence Attribution Coverage Table (`Addendum 2 §5.5`)

Measured across the five Set A bilingual review packets (`story-01`..`story-05`) using `extractQuotedDialogueSpans`, `buildChapterDialogueRegisterLedger`, and `lintParagraphDirectedPronouns`:

| Story ID | Prose Paragraphs | Total English Quoted Occurrences | Fully Attributed (`textual` / unique `ledger`) | `partial_attribution` | `ambiguous_ledger_match` | `unattributed` / `pronoun_tag_only` | `quote_count_mismatch` (typographic/single-quote difference) | False-Positive Findings on Clean Pairs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `story-01` | 59 | 54 | 7 | 0 | 10 | 37 | 0 | 0 |
| `story-02` | 54 | 56 | 19 | 2 | 4 | 17 | 14 | 0 |
| `story-03` | 54 | 41 | 13 | 0 | 4 | 13 | 11 | 0 |
| `story-04` | 53 | 40 | 9 | 1 | 11 | 18 | 1 | 0 (1 true positive on `[P37]` `নিয়ে আয়`) |
| `story-05` | 53 | 40 | 9 | 0 | 10 | 20 | 1 | 0 |

As predicted in `Addendum 2 §5.5`, unattributed turns, pronoun-only speech tags (`"..." she said`), and multi-dyad speakers without a vocative or addressee tag fail closed into `unattributed` / `pronoun_tag_only` / `ambiguous_ledger_match` with **zero false-positive enforcement or auto-repairs**.

---

## 7. Anti-Hardcoding Verification (`Plan §8 item 6`)

```text
$ grep -rnE "(Rafi|Harun|Chaudhurani|Farhan|Nadia|Nitai|Zamindar|Bailiff|Subimal|Girish|Sevren|Tovan|Zoya|Tania|Babu Dey|চৌধুরানী|সেভরেন|ফারহান)" lib/ | cut -d: -f1 | sort -u
lib/gemini-service.ts
lib/sample-passages.ts
lib/terminology.test.ts
```

- `lib/types.ts` and `lib/terminology.ts` have **zero** matches.
- The single match in `lib/gemini-service.ts` (line 3483) is the pre-existing PPH-3 frozen Stage 4 prompt instruction (`"To Nadia’s total astonishment..."`), and `lib/sample-passages.ts` is the pre-existing sample passage library. No story-specific or B-SPEC character names were added to production code.
