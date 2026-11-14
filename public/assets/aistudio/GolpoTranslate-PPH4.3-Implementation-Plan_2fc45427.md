# GolpoTranslate PPH-4.3 — Implementation Plan

**Milestone:** PPH-4.3 — Directed Pronoun & Kinship Consistency (Readiness Verification Step 4)
**Status:** PLANNING ONLY — NOT AUTHORIZED. No application code, prompts, tests, or configuration may be modified under this plan until the owner separately authorizes implementation.
**Prepared by:** Muse (project lead) — 2026-11-14
**Baseline:** post-PPH-4.5 code, repository commit `56fc49f` — suite **229/229** independently reproduced 2026-11-14 (Node v24.22.1, tsx v4.23.15).
**Acceptance bar:** **234/234** (229 + 5 new Set A tests), `npm run build` passes, eslint clean on all changed files.

## §0. Summary

PPH-4.3 fixes four Major defects (D-04, D-05, D-06, D-23) in which the pipeline lets a character's second-person address register drift — তুমি vs তুই vs আপনি — across chunks and across Stage 4 windows, and lets Stage 3/4 replace an explicit proper-name vocative ("Sevren", "Farhan") with a kinship noun ("ভাই").

The design follows the pattern established in PPH-4.1/4.4/4.5: **a deterministic lint + sanitize layer is the hard safety net the tests prove; prompt hints are only a soft layer.** The new deterministic core is:

1. `DirectedAddressRule` — a structured per-dyad lock (`speaker -> addressee -> ONE canonical register`), replacing the flat slash-ambiguous `"তুমি/তুই (Dialogue)"` strings.
2. `normalizeCharacterDirectedRegisters` — deterministic normalizer that resolves legacy slash-ambiguous profiles to a single canonical register per dyad (first-listed wins; explicit rules win over normalization; never invent a register).
3. `extractDialogueSecondPersonRegisterSignatures` — pronouns AND 2nd-person imperative verbs (`এসো` vs `আয়`, `দাও` vs `দে`), with a mandatory homograph guard for the ambiguous verbs (`আয়` = income, `দে` = surname, `কর` = tax, `দিন` = day, `যান` = vehicle, `খান` = surname, `নাও` = boat).
4. `lintParagraphDirectedPronouns` — deterministic validator against an applicable rule, including the `vocative_name_replaced_by_kinship` check.
5. Cumulative **Chapter Dialogue Register Ledger** (Stage 3) and a register-scoped **Stage4CrossWindowLedger** (Stage 4) — locks carried across all prior chunks / all prior windows, not just the last 2–3 paragraphs.
6. Enforcement in `sanitizeStage4EditedParagraph`: Rule 4.3-S1 (block unprovoked Stage 4 register mutation, only against an established rule/lock) and Rule 4.3-S2 (cross-window alignment to a harmonized value).

## §1. Governing registry and corrections to the spec

The authoritative test inventory is the **PPH-4 Final Readiness Verification** registry (275 total = 212 legacy + 27 Set A + 36 Set B-SPEC). Where the Engineering Specification disagrees with the registry, the registry governs. The following corrections were established during planning and are part of this plan:

### 1.1 Test IDs — T-4.3-06/07 do NOT exist

- The spec §1.2 (Master Defect Table, row D-23) lists `T-4.3-06` (`imperative_verb_register_signature_eso_vs_ay`) and `T-4.3-07` (`stage4_reverts_unauthorized_imperative_register_drop`).
- The spec's own §8.2/§9 and the Readiness Verification registry consolidate PPH-4.3 into **5 tests, T-4.3-01..05**, with D-23 covered by **T-4.3-05** (which asserts both the signature detection — including ignoring the noun "মাসিক আয়" — and the Stage 4 revert).
- **Governing:** T-4.3-06 and T-4.3-07 do not exist as separate tests. Their content is folded into T-4.3-05. No test with either ID may be added. (Same drift class as the spec's §7.4 prose "25 new deterministic unit tests" — a stale draft count written before T-4.4-03 and T-4.3-05 were added; the correct count is **27** Set A.)

### 1.2 B-SPEC split correction — PPH-4.3 is 3P+3N, not 2P+2N

- The PPH-4.5 plan (§3) stated the remaining B-SPEC as "PPH-4.3 (2P+2N) and PPH-4.2 (5P+4N)". That split was wrong.
- The Readiness Verification registry (§7, milestone row) and the Generalization Gate (§B-4.3, lines 86–95) agree: **PPH-4.3 = 3 positive (B-4.3-P1..P3) + 3 negative (B-4.3-N1..N3) = 6 cases.**
- Corrected arithmetic: after PPH-4.5, B-SPEC stood at 11/18 positive, 12/18 negative (23/36). After PPH-4.3 it will be **14/18 positive, 15/18 negative (29/36)**. Remaining for PPH-4.2: **4P+3N = 7 cases** (not 5P+4N). Total remaining 13 is unchanged; only the split is corrected.

### 1.3 Spec citation corrections (verified on commit 56fc49f)

The spec's line citations are pre-PPH-4.1 numbers and do not match the current code. The verified current anchors govern (§3). The material corrections are:

1. `extractDialogueSecondPersonPronounFamilies` is at `lib/gemini-service.ts:4088` (spec says :3830–3853).
2. `sanitizeStage4EditedParagraph` is at `lib/gemini-service.ts:2486` (spec says :2315).
3. `buildCrossChunkContinuityBlock` is at `lib/gemini-service.ts:1801` (spec says :1786–1938).
4. `STAGE4_CONTINUITY_PARAGRAPH_COUNT = 2` is at `lib/gemini-service.ts:2344` (spec cites :2182).
5. `runLiteraryEditingPass` is at `lib/gemini-service.ts:2703` (spec says :2540–2810).
6. Stage 5's `sanitizeAndValidateRefinedParagraph` is at `lib/gemini-service.ts:4474` (spec says :4265).
7. `STAGE3_DEFAULT_CONTEXT_WINDOW = 4` is at `lib/gemini-service.ts:1524` (spec-era :1509).
8. `buildStage4WindowLintGuidanceBlock` is at `lib/gemini-service.ts:2414` (spec-era :2252–2304).
9. **`hasApni` and `hasTumi` do NOT exist in the current code.** The spec's D-06 root-cause claim — "hasApni and hasTumi are checked at lines 1815–1816, but hasTui is never checked" — is stale. The current `buildCrossChunkContinuityBlock` has **no 2nd-person dialogue-register checks at all**; it tracks only 3rd-person narrative registers ("CHARACTER 3RD-PERSON NARRATIVE REGISTER LOCK", :1940). PPH-4.3 therefore **adds** a 2nd-person dialogue-register section to the block (hasApni + hasTumi + hasTui); it does not "fix a missing hasTui check" in existing code.
10. **There is no `slice(-3)` and no `previousChunkTail` anywhere in the library code.** The spec's D-05 root-cause narrative ("[P15] was 4 paragraphs back, outside the 3-paragraph tail [P16–P18]") describes runner/config behavior (config Stage 3 continuity tail = 3; runner `contextWindow` = 2), not library code. `translateChunkFaithfully` (:2094) receives caller-supplied `previousContextParagraphs` and `priorTranslatedPairs`; the library never truncates them. The fix (cumulative ledger built from `priorTranslatedPairs`) therefore lives in the library, where tests can prove it — the runner's tail size is not changed by this milestone.
11. **The types `StoryUnderstanding` and `ProjectMemory` do not exist.** The spec §4.2 instructs adding `directedAddressRules` to "StoryUnderstanding, CharacterMemoryItem, and ProjectMemory". The actual types are `StoryContextProfile` (`lib/types.ts:16` — the Stage 1 output) and `TranslationProject` (`lib/types.ts:253` — the stored project record). `directedAddressRules` goes on those two (§5.1). `CharacterMemoryItem` (`lib/types.ts:29`) keeps its flat `pronouns` string as the legacy input the normalizer reads.
12. The spec §4.1's `CharacterMemoryItem` snippet (`name`, `role`, `voiceStyle`) is approximate. The real fields are `id, englishName, banglaName, relationships, pronouns, personality, speakingStyle, notes` (`lib/types.ts:29–38`).

## §2. The four defects

### D-04 — Stage 4 window-boundary register split (Major)
- **Story-03**, `[P14, P15]` vs `[P26, P28]`, peer dyad **Zoya ↔ Tania**.
- English: [P14] "Did you unplug the router when you moved the ring light?" Tania asked. [P15] "Why would I touch the router?" Zoya set the bowl down… [P26] "You want the receipt?" Zoya asked… [P28] "Give me the bowl," Tania said… "Don't throw that water out…"
- Stage 3 used `তুই / তোর / দে / ফেলিস না` in [P14, P26, P28]. Stage 4 Window 1 ([P01–P20]) harmonized [P14, P15] to `তুমি` ("রিং লাইটটা সরানোর সময় তুমি কি রাউটারের প্লাগ খুলেছিলে?"); Window 2 ([P21–P40]) kept Stage 3's `তুই` ("তোর রসিদটা লাগবে?", "বাটিটা দে… ওই পানিটা বাইরে ফেলিস না।").
- Root cause (verified): Stage 1 profiles for Zoya and Tania list `"Pronouns: সে/তার (Narrative), তুমি/তুই (Dialogue)"` — an unlocked dual option. `STAGE4_CONTINUITY_PARAGRAPH_COUNT = 2` passes only the last 2 edited paragraphs of Window 1 ([P19, P20]) into Window 2, and neither contains Zoya↔Tania dialogue — so Window 2 had zero visibility of the harmonization. `sanitizeStage4EditedParagraph` never enforces register signatures (only Stage 5 compares pronoun families, and only pronouns).

### D-05 — Cross-chunk register drift, outside the tail (Major)
- **Story-04**, `[P15]` vs `[P30, P32]`, dyad **Pranabesh Datta → Girish Babu**.
- [P15] (Chunk 1): "আপনি তো তেল মাখানো কাগজটা দেখেনইনি।" (আপনি — Pranabesh to the elderly head clerk Girish Babu.) [P30] (Chunk 2): "উইলো ঝোপ আর নালার মাঝখানে তোমার সাত চেইন নিচু পাড় আছে…" [P32]: "আমরা যদি তোমার লাল দাগের ওপর খোয়ার পাথর বসাই…" (তোমার — same speaker-addressee pair.)
- Root cause (verified in substance, mechanism corrected per §1.3 items 9–10): `CharacterMemoryItem` has no structured `(Speaker -> Addressee)` directed register table, so Chunk 1 chose আপনি and Chunk 2 chose তুমি/তোমার for the same pair. The continuity block receives only caller-supplied previous context and tracks 3rd-person narrative registers only — it never carries a 2nd-person directed lock forward.
- Control case inside the same defect: `[P20]` Girish Babu → Nabin Sardar = তুই is **permitted** (English uses the derogatory vocative "boy": "When you are forty years at a desk, boy, you will know…"). The fix must not flatten this — it is a directed-edge distinction, not a scene-level one.

### D-06 — Kinship drift + register drift (Major)
- **Story-05**, `[P18]` vs `[P31]` (plus `[P28, P29, P44, P46]`), dyad **Sevren ↔ Tovan** (cousins, not brothers).
- [P18] (Chunk 1): "শিঙাটা নিচু করে ধরো,… তুমি কিনারা দিয়ে বাতাস ঢুকতে দিচ্ছ, তোভান।" (ধরো / তুমি.) [P29] (Chunk 2): "তোর হাত কাঁপছে,… বাঁটালিটা নামিয়ে রাখ।" (তোর / রাখ vs [P18]'s তুমি / ধরো.) [P31]: "ওরা খাঁচাটা কেন নেবে, ভাই?…" — the explicit vocative proper name "Sevren" replaced by "ভাই". [P28]: "তোভান কেবল তার চাচাতো ভাইই ছিল না…" [P46]: "কুন্ডটা ঠান্ডা হতে দাও, ভাই,…" (vocative "cousin" rendered as bare "ভাই").
- Root cause (verified): no kinship lock anywhere in Stage 3/4 mapping "cousin" consistently or preserving a vocative proper name; and the continuity block tracks no 2nd-person register at all (§1.3 item 9).

### D-23 — Stage 4 imperative verb register drop (sub-instance of D-05/D-06)
- **Story-04**, `[P04]` vs `[P37]`, dyad **Pranabesh → Subimal** (younger assistant, তুমি).
- [P04]: "দেখো, সুবিমল" (তুমি imperative). [P37] Stage 3: "লণ্ঠনটা কাছে নিয়ে এসো, সুবিমল," (তুমি). [P37] Stage 4 Final: "লণ্ঠনটা কাছে নিয়ে আয়, সুবিমল," (তুই imperative — corrupted).
- Root cause (verified): `sanitizeStage4EditedParagraph` does not call any register-signature check; and `extractDialogueSecondPersonPronounFamilies` checks **pronouns only** — [P37] contains no pronoun token at all, so a pronoun-only check is completely blind to `এসো → আয়`.

## §3. Verified code anchors (commit 56fc49f)

### 3.1 What exists (verified by reading)

| Anchor | Location | Verified state |
|---|---|---|
| `extractDialogueSecondPersonPronounFamilies` | `lib/gemini-service.ts:4088` (module-private) | Pronoun-only: তুই/তোকে/তোর/তোরা/তোদের; তুমি/তোমাকে/তোমার/তোমরা/তোমাদের/তোমায়; আপনি/আপনাকে/আপনার/আপনারা/আপনাদের. **No imperative verbs.** Called only in Stage 5 (`sanitizeAndValidateRefinedParagraph`, :4634–4635, comparing current vs candidate families). |
| `buildCrossChunkContinuityBlock` | `lib/gemini-service.ts:1801` | Params: `currentParagraphs`, `previousContextParagraphs?`, `priorTranslatedPairs?`, `storyContext?`, `characters?`, `terminology?`. Emits "EARLIER STORY CONTINUITY ANCHORS" (up to 6, `.slice(0, 6)`) and the 3rd-person narrative register lock (:1940). **No 2nd-person register section; no hasApni/hasTumi/hasTui.** |
| `translateChunkFaithfully` | `lib/gemini-service.ts:2094` | Receives caller-supplied `previousContextParagraphs` + `priorTranslatedPairs`; passes them to the continuity block (:2120) and injects them verbatim as "PRECEDING PARAGRAPHS" (:2130). No truncation in the library. |
| `STAGE3_DEFAULT_CONTEXT_WINDOW = 4` | `lib/gemini-service.ts:1524` | Defined; asserted = 4 in tests; **never referenced by truncation logic** (pre-existing condition, unchanged by this milestone). |
| `STAGE4_CONTINUITY_PARAGRAPH_COUNT = 2` | `lib/gemini-service.ts:2344` | Used in `runLiteraryEditingPass` (:2799) — only the last 2 edited Bangla paragraphs of the preceding window are passed as cross-window context. |
| `sanitizeStage4EditedParagraph` | `lib/gemini-service.ts:2486` | Params: `{englishParagraph, draftBanglaParagraph, editedBanglaParagraph, hydratedGlossary?}`. Calls `lintParagraphTerminology` on draft + edited with a `countHighViolations` auto-revert (PPH-4.4/4.5 pattern). **No register-signature call anywhere in :2486–2700.** |
| `runLiteraryEditingPass` | `lib/gemini-service.ts:2703` | Window loop at :2780; per-window glossary filtering (PPH-4.4) + memory block from `formatStageMemoryPromptBlock` (:2788); lint guidance block at :2829; sanitizer call at :3016. **No cross-window ledger of any kind.** |
| `buildStage4WindowLintGuidanceBlock` | `lib/gemini-service.ts:2414` | Prompt block for the window lint guidance (PPH-4.4/4.5 wiring point). |
| `formatStageMemoryPromptBlock` | `lib/gemini-service.ts:2276` | Builds the character + glossary memory block for Stage 3 (:2114), Stage 4 (:2788), and other stages. |
| `STAGE1_RESPONSE_SCHEMA` / `buildStage1WindowPrompt` | `lib/gemini-service.ts:209` / `:910` | Stage 1 schema + prompt. The Stage 1 prompt already asks (at :968–970) for reciprocal address pairs in `pronouns`/`relationships` and forbids inventing unestablished registers — prompt-only, no structured field, no deterministic enforcement. |
| `CharacterMemoryItem` | `lib/types.ts:29` | Fields: `id, englishName, banglaName, relationships, pronouns, personality, speakingStyle, notes`. `pronouns` is a flat string (e.g. `"তুমি/তুই (Dialogue)"`). |
| `StoryContextProfile` | `lib/types.ts:16` | Stage 1 output: `summary, narrativeTimeline, importantEvents, emotionalContext, literaryTone, locations`. No directed rules. |
| `TranslationProject` | `lib/types.ts:253` | Stored record: `characterMemory, storyContext, terminologyMemory, …`. No directed rules. |
| `lintParagraphTerminology` | `lib/terminology.ts:2766` | Signature `(paragraph: ParagraphPair, glossary, options)`; `ParagraphPair` = `{index, englishText, banglaText, …}` (`lib/types.ts:162`). |
| `mergeVerificationReportWithTerminologyLint` | `lib/terminology.ts:4926` | Stage 5 surfacing point (PPH-4.4/4.5 wiring point). |
| Prompt-level register guidance | `:2177` (Stage 3), `:2299`, `:2884` (Stage 4) | Prompts already say "100% consistent directed speaker-to-addressee pronouns" — **prompt-only, no deterministic enforcement.** That gap is what this milestone closes. |

### 3.2 What does NOT exist (verified by grep on 56fc49f)

`normalizeCharacterDirectedRegisters` (0), `extractDialogueSecondPersonRegisterSignatures` (0), `lintParagraphDirectedPronouns` (0), `Stage4CrossWindowLedger` (0), `DirectedAddressRule` (0), `directedAddressRules` (0), `hasTui` (0 — anywhere in `lib/` or `app/`), `hasApni` (0), `hasTumi` (0), `slice(-3)` (0), `previousChunkTail` (0).

## §4. Fail-before evidence (verified by Muse on current code, 2026-11-14)

Script: `/tmp/pph43-failbefore.ts` (tsx; absolute import paths to the repo's `lib/`). **7/7 checks pass** (i.e. the defects reproduce on current code):

1. **D-23:** `sanitizeStage4EditedParagraph` on draft `"লণ্ঠনটা কাছে নিয়ে এসো, সুবিমল,"` / edited `"লণ্ঠনটা কাছে নিয়ে আয়, সুবিমল,"` returns the edited text unchanged — the `এসো → আয়` flip is **not** reverted.
2. **D-05:** `buildCrossChunkContinuityBlock` called with a `priorTranslatedPairs` entry carrying [P15]'s আপনি rendering returns a block containing **no** `Pranabesh`/`Girish` lock at all.
3. **D-04 / D-05 / D-06 / D-23:** `lintParagraphTerminology` returns **0 findings** on all four defect representatives (no directed-pronoun lint exists).
4. **B-4.3-P1:** `sanitizeStage4EditedParagraph` on draft `"ঠান্ডা বাটালিটা দাও তো, রাফি,"` / edited `"ঠান্ডা বাটালিটা দে তো, রাফি,"` returns the edited text unchanged — the `দাও → দে` flip is **not** reverted.

Plus code-reading evidence (§3): the pronoun function is blind to imperative-only register (its regexes contain pronoun stems only); the sanitizer never calls it; the continuity block has no 2nd-person section; no ledger of any kind exists in Stage 4.

Argon's implementation report must still record its own exact fail-before run (the 5 new tests failing 0/5 on pre-PPH-4.3 code), as in PPH-4.1/4.4/4.5. Muse's behavioral checks above do not substitute for it.

## §5. Design

Core distinction (same as PPH-4.5): **deterministic lint + sanitize is the hard safety net the tests prove; prompt hints are only a soft layer.** Nothing in this section may be implemented by prompt text alone — every acceptance case must pass through the deterministic functions below.

### 5.1 Data model (`lib/types.ts`)

```ts
export type BanglaSecondPersonRegister = 'আপনি' | 'তুমি' | 'তুই';
export type BanglaThirdPersonRegister = 'তিনি' | 'সে';

export interface DirectedAddressRule {
  speaker: string;                            // English canonical name, e.g. "Pranabesh Datta"
  addressee: string;                          // English canonical name, e.g. "Girish Babu"
  defaultRegister: BanglaSecondPersonRegister; // Exactly ONE canonical register — never a slash pair
  imperativeVerbTier: 'apni' | 'tumi' | 'tui'; // 'আসুন/দিন/করুন' | 'এসো/দাও/করো' | 'আয়/দে/কর'
  lockedKinshipOrVocative?: string;           // e.g. "চাচাতো ভাই (narrative); keep proper name 'সেভরেন' when English uses 'Sevren'"
  forbiddenVocativeSubstitutions?: string[];  // e.g. ["ভাই"] when the English vocative is "Sevren"
  allowedShiftCondition?: string;             // Explicit source-text trigger if the register may shift (e.g. "Only when addressing Nabin Sardar as 'boy' in [P20]")
}
```

- Add optional `directedAddressRules?: DirectedAddressRule[]` to **`StoryContextProfile`** (Stage 1 output) and to **`TranslationProject`** (stored record). Backward-compatible: optional field, existing stored JSON without it keeps working.
- Do NOT add it to `CharacterMemoryItem` — rules are dyad-level, not per-character. The per-character flat `pronouns` string stays as the legacy input the normalizer (§5.2) reads.

### 5.2 `normalizeCharacterDirectedRegisters` (`lib/gemini-service.ts`)

Deterministic fallback normalizer for legacy Stage 1 profiles. Contract:

```ts
normalizeCharacterDirectedRegisters(
  characters: ReadonlyArray<CharacterMemoryItem>,
  dyads: ReadonlyArray<{ speaker: string; addressee: string }>
): DirectedAddressRule[]
```

- For each dyad, look up the speaker's `pronouns` string and parse its dialogue-register part.
- **Slash-ambiguous** (`তুমি/তুই`, `আপনি/তুমি`, `তুমি/আপনি`, …) → canonical register = **first listed**. (Zoya ↔ Tania: `"তুমি/তুই (Dialogue)"` → `তুমি` for both directions.) This is the spec's rule, and it matches the harmonized value Stage 4 Window 1 chose in D-04.
- **Single register** (`তুমি`, `আপনি`, `তুই`) → that register.
- **Absent / "Uncertain / Not established in source"** → emit **no rule**. Never invent a register.
- `imperativeVerbTier` is derived from the canonical register (`আপনি`→`apni`, `তুমি`→`tumi`, `তুই`→`tui`).
- **Precedence:** an explicit `DirectedAddressRule` (from Stage 1 or the ledger) always wins over a normalized rule. Normalization is a fallback for legacy profiles, not an override.
- The function is pure and exported for unit tests. T-4.3-01 pins it.

### 5.3 `extractDialogueSecondPersonRegisterSignatures` (`lib/terminology.ts`, exported)

Replaces (for new code) the pronoun-only `extractDialogueSecondPersonPronounFamilies` (`gemini-service.ts:4088`). The old function is **not deleted and not modified** — Stage 5 keeps calling it; the new function is the one the Stage 3/4 guards use. (Deleting it would churn Stage 5 for no benefit.)

```ts
export interface RegisterSignatureOccurrence {
  tier: 'apni' | 'tumi' | 'tui';
  kind: 'pronoun' | 'imperative';
  start: number;  // index in the normalized Bangla text
  end: number;
  text: string;
}
export interface DialogueRegisterSignatures {
  families: Set<'apni' | 'tumi' | 'tui'>;
  occurrences: RegisterSignatureOccurrence[];
}
export function extractDialogueSecondPersonRegisterSignatures(banglaText: string): DialogueRegisterSignatures
```

**Step 1 — quoted dialogue spans only.** Extract quoted spans (`"…"`, `“…”`, `'…'`, `‘…’`) first. Signatures are detected **inside quoted dialogue only** — narrative text (e.g. a narrator saying "তিনি বললেন") must never contribute a 2nd-person signature. If the paragraph has no quoted spans, the result is empty.

**Step 2 — pronoun families (inside quotes).** The existing lists, unchanged (they already match the spec §4.4):
- `apni`: `আপনি|আপনাকে|আপনার|আপনারা|আপনাদের`
- `tumi`: `তুমি|তোমাকে|তোমার|তোমরা|তোমাদের|তোমায়`
- `tui`: `তুই|তোকে|তোর|তোরা|তোদের`
Word-boundary matching on normalized Bangla Unicode, as in the existing function.

**Step 3 — imperative verb tiers (inside quotes).** Closed lists (spec §4.4, verified against the defect texts):
- `tui`: `আয়|যা|দে|নে|বস|ওঠ|শোন|দেখ|বল|কর|রাখ|ধর|থাম|খা|পড়|ফেলিস|করিস|যাস|বলিস|দিস|নিস|থাকিস|আসিস|দেখিস` (+ `ছোঁ` — see note below)
- `tumi`: `এসো|যাও|দাও|নাও|বসো|ওঠো|শোনো|দেখো|বলো|করো|রাখো|ধরো|থামো|খাও|পড়ো|ফেলো|দিও|নিও|ফেলো না|করো না`
- `apni`: `আসুন|যান|দিন|নিন|বসুন|উঠুন|শুনুন|দেখুন|বলুন|করুন|রাখুন|ধরুন|থামুন|খান|পড়ুন|ফেলুন|করবেন|দেবেন|নেবেন|বলবেন`
- Note: the spec's tui list includes `ছোঁ` (touch, intimate imperative). It is unambiguous (no common noun reading) and is kept. Negative imperatives (`ফেলিস না`, `ফেলো না`, `করো না`) are matched as multi-word units before their bare stems, so `ফেলিস না` is one `tui` occurrence, not a `ফেলিস` + `না` pair.

**Step 4 — the homograph guard (MANDATORY).** Seven imperative tokens are homographs with common nouns/names and are **ambiguous**:

| Token | Imperative reading | Noun/name reading |
|---|---|---|
| `আয়` (tui) | "come" | income (`মাসিক আয়`, `আয়-ব্যয়`) |
| `দে` (tui) | "give" | surname Dey (`বাবু দে`) |
| `কর` (tui) | "do" | tax (`পৌরসভার কর`, `করটুকু`) |
| `দিন` (apni) | "give" | day (`সেদিন`, `একদিন`, `দিনটা`) |
| `যান` (apni) | "go" | vehicle (`যানবাহন`, `যানটা`) |
| `খান` (apni) | "eat" | surname/title Khan (`খান সাহেব`) |
| `নাও` (tumi) | "take" | boat (`নাওটা`, `নাওয়ে`) |

For these seven — and ONLY these seven — the token counts as an imperative marker **only if** it passes the exclusions first, then a positive-position test. Apply in this order:

1. **Compound/suffix exclusion.** Token inside a hyphenated compound (`আয়-ব্যয়`) or carrying a nominal suffix (`-এর`, `-কে`, `-টা`, `-টি`, `-টুকু`, `-গুলো`, `-তে`, `-য়`, `-র` as a case ending, e.g. `আয়ের`, `করটুকু`, `দিনটা`, `যানটা`) → noun/name, **never** a marker.
2. **Name/title exclusion.** Token immediately preceded by a name/title word from the closed list (`বাবু`, `সাহেব`, `মিঃ`, `শ্রী`, `মশাই`, `বাবুমশাই`, `চৌধুরী`, `খান` when it precedes `সাহেব`…) or immediately followed by a title word (`সাহেব`, `বাবু`, `মশাই`) → name, **never** a marker. (Covers `বাবু দে`, `খান সাহেব`.)
3. **Noun-modifier exclusion.** Token immediately preceded by a noun-modifier from the closed list (`মাসিক`, `মোট`, `বার্ষিক`, `বাড়তি`, `সরকারি`, `দৈনিক`, `সাপ্তাহিক`) or by a genitive **noun** (a word ending in `-র`/`-এর` that is NOT in the closed pronoun list `তোমার|আমার|তার|আপনার|তাদের|আমাদের|তোদের|তোমাদের`), or immediately followed by a postposition (`দিয়ে`, `থেকে`, `জন্য`, `ওপর`, `নিচে`, `কাছে`) → noun, **never** a marker. (Covers `মাসিক আয়`, `পৌরসভার কর`, `আয় দিয়ে`. The pronoun exception matters: `তোমার কর` ("do your [thing]") is a verb, `পৌরসভার কর` is a noun.)
4. **Positive imperative position.** Only if rules 1–3 did not exclude it, the token counts as a marker **only if** (a) it is immediately followed by `, ` + a vocative word inside the same quote (`আয়, সুবিমল`, `দে, রাফি`), or (b) it stands at the end of the quoted clause (immediately before `।` / `?` / `!` / closing quote), or (c) it is immediately followed by an imperative particle (`তো`, `না`, `নি` — `দে তো`, `আয় না`, `কর না`). Otherwise it is **not counted** — ambiguous, ignored.

**Precision-first trade-off (stated explicitly):** the guard is deliberately precision-first. A token that fails rule 4 is ignored, which can miss a genuine imperative (a recall gap) — that is accepted. A missed marker means the lint does not fire on that paragraph; it never means a correct translation is corrupted. The guard must NOT be loosened to gain recall. Worked checks (all must hold):
- N1: `খাতাটা দেখুন, বাবু দে,` → `দে` excluded by rule 2 (preceded by `বাবু`) → no `tui`; `দেখুন` → `apni`. `মাসিক আয় দিয়ে পৌরসভার করটুকুই…` → `আয়` excluded by rule 3 (`মাসিক`), `করটুকুই` excluded by rule 1 (suffix) → no `tui`. Result: `{apni}` only, zero findings.
- D-23: `নিয়ে আয়, সুবিমল` → `আয়` passes rules 1–3, matches 4(a) (before `, সুবিমল`) → `tui`. `নিয়ে এসো, সুবিমল` → `এসো` unambiguous → `tumi`.
- P1: `দে তো, রাফি` → `দে` matches 4(c) (`তো`) → `tui`. `দাও তো, রাফি` → `দাও` unambiguous → `tumi`.
- D-04 [P28]: `বাটিটা দে` → `দে` at clause end, 4(b) → `tui`; `ফেলিস না` → unambiguous `tui`.
- Reordered-syntax check (from the PPH-4.5 cuff-rule lesson): the guard is per-occurrence and position-local. A correct rendering elsewhere in the sentence never grounds or suppresses another occurrence's evaluation.

### 5.4 `lintParagraphDirectedPronouns` (`lib/terminology.ts`, exported)

```ts
export interface DirectedPronounFinding {
  code: 'register_violation' | 'vocative_name_replaced_by_kinship';
  severity: 'high';
  tier?: 'apni' | 'tumi' | 'tui';
  expectedRegister?: BanglaSecondPersonRegister;
  message: string;
  span?: { start: number; end: number; text: string };
  suggestedRepair?: string;
}
export function lintParagraphDirectedPronouns(
  paragraph: ParagraphPair,
  rule: DirectedAddressRule
): DirectedPronounFinding[]
```

- **One rule per call.** The caller (ledger / Stage 3-4 wiring) supplies the applicable rule for the paragraph's dyad. The function does NOT infer speaker/addressee from unattributed text — attribution is the ledger's job (§5.5), not the lint's. This keeps the lint deterministic and testable.
- **`register_violation`:** extract signatures from the Bangla dialogue (§5.3). If the signature set is a **single** register and it contradicts `rule.defaultRegister`, emit a finding — **unless** the English text matches `rule.allowedShiftCondition` (see below). If the signature set is mixed/empty, emit nothing (do not guess).
- **`allowedShiftCondition`:** if the rule carries one, and the English paragraph contains its trigger (the condition is matched as a case-insensitive substring/regex on the English text — e.g. `boy`, `thief`, `get out`), the shift is permitted and **no finding** is emitted. This is what makes B-4.3-N3 and the [P20] "boy" control case pass.
- **`vocative_name_replaced_by_kinship`:** if the English quote contains an explicit proper-name vocative (`, Name` / `Name,` inside quotes — the name taken from `rule.speaker`/`rule.addressee` or the characters list) and the Bangla quote omits that character's Bangla proper name while inserting a kinship noun from the closed list (`ভাই`, `দাদা`, `ভাইয়া`, `আপা`, `দিদি`) → finding with `suggestedRepair` = the Bangla proper name restored in place of the kinship noun. If `rule.forbiddenVocativeSubstitutions` is set, its entries are the kinship nouns checked; otherwise the closed list above applies.
- **Narrative kinship:** the same finding covers narrative `"cousin"` rendered as bare `"ভাই"` when the rule's `lockedKinshipOrVocative` states the cousin relationship (use `চাচাতো/মামাতো/খুড়তুতো ভাই` in narrative; never bare `ভাই` for a cousin). The test pins [P46] (`"কুন্ডটা ঠান্ডা হতে দাও, ভাই,"` for vocative "cousin").

### 5.5 Chapter Dialogue Register Ledger (cumulative, Stage 3)

A pure builder in `lib/terminology.ts` (exported for tests):

```ts
export interface DialogueRegisterLedger {
  locks: ReadonlyArray<DirectedAddressRule>;  // one per dyad, in first-established order
  lockFor(speaker: string, addressee: string): DirectedAddressRule | undefined;
}
export function buildChapterDialogueRegisterLedger(
  priorTranslatedPairs: ReadonlyArray<PriorTranslatedPair>,
  explicitRules: ReadonlyArray<DirectedAddressRule>
): DialogueRegisterLedger
```

- **Sources, in precedence order:** (1) explicit `DirectedAddressRule`s (from Stage 1 / the normalizer) always win; (2) observed evidence from `priorTranslatedPairs` — for each prior pair, extract the Bangla dialogue signatures (§5.3) and, **where the dyad is attributable** (vocative name inside the quote matching a known character, or a dialogue tag `X said/asked` in the English), record the observed single-register signature as the lock for that dyad. **Unattributed paragraphs contribute no dyad lock** — the ledger never guesses a speaker/addressee from unattributed text. This is a deliberate honesty boundary: T-4.3-03's [P15] lock is supplied as an explicit rule (Stage 1 output), and the ledger's job is to **retain** it across all prior chunks and make it available to Chunk 2/3 — not to infer Pranabesh from "[P15]" text.
- **Cumulative, not tail-limited:** the ledger is built from **all** supplied prior pairs, not the last 2–3 paragraphs. This is the fix for D-05 ([P15] is outside any tail).
- **Injection:** `buildCrossChunkContinuityBlock` (§5.6) receives the ledger (or the rules + pairs it is built from) and injects the locked `(Speaker -> Addressee -> Register + Imperative Tier)` table into the current chunk's prompt, restricted to dyads that actually appear in the current chunk (same <300-token discipline as PPH-4.4's prompt-block cap).

### 5.6 `buildCrossChunkContinuityBlock` — add the 2nd-person section

- Add a **DIALOGUE REGISTER** section to the block (new code, alongside the existing 3rd-person narrative lock — do not modify the 3rd-person logic).
- The section reports, for each dyad in the ledger: the locked register + imperative tier, computed from `priorTranslatedPairs` + explicit rules. It tracks **all three** registers — `hasApni`, `hasTumi`, **and** `hasTui` (the `তুই` check the spec assumed existed and never did; §1.3 item 9).
- The section is emitted only when the ledger has locks for dyads appearing in the current chunk (no noise when there is nothing to lock).
- T-4.3-04 pins: the block tracks `তুই`/`তুমি`/`আপনি`, flags the [P18] (`তুমি`) vs [P29] (`তোর/রাখ`) drift, and the vocative check flags [P31].

### 5.7 `Stage4CrossWindowLedger` — register-scoped only (`lib/gemini-service.ts`)

A cumulative record maintained across Stage 4 windows inside `runLiteraryEditingPass`:

```ts
interface Stage4CrossWindowLedger {
  directedRegisterLocks: Map<string, BanglaSecondPersonRegister>; // key "speaker->addressee"
}
```

- **After each window** (once it has passed `sanitizeStage4EditedParagraph`), update the ledger with (a) the chapter's `DirectedAddressRule`s and (b) any dyad the window **legitimately harmonized** from an unlocked state (e.g. Zoya ↔ Tania → `তুমি` in Window 1, D-04).
- **Before each subsequent window**, inject a mandatory `[CROSS-WINDOW REGISTER ALIGNMENT]` directive into the window prompt listing the locked dyads, and pass the ledger into `sanitizeStage4EditedParagraph` for S2 enforcement (§5.8).
- **Scope boundary (hard):** the 4.3 ledger records **directed-register locks ONLY**. It does NOT record recurring objects, props, materials, or renderings (`colander` চালনি/ঝাঝরি, `slip-bolt`, `hemp`, …). The recurring-object/prop ledger is PPH-4.2's work (D-08..D-14) and must NOT be built here. A `Stage4CrossWindowLedger` that carries prop renderings is out of scope and a plan violation.

### 5.8 `sanitizeStage4EditedParagraph` — Rules 4.3-S1 and 4.3-S2 + vocative repair

Inside `sanitizeStage4EditedParagraph` (`lib/gemini-service.ts:2486`), after the existing terminology-lint auto-revert and alongside the PPH-4.4/4.5 guards:

- **Rule 4.3-S1 (Block Unprovoked Stage 4 Register Mutation):** compute the signatures of `draftBanglaParagraph` (Stage 3) and `editedBanglaParagraph` (Stage 4 candidate) via §5.3. If the draft's signature set is a **single** register, that register **conforms to an applicable DirectedAddressRule or ledger lock** for the paragraph's dyad, and the candidate's signature set is a single **different** register → **deterministically revert** the mutated dialogue verb/pronoun spans to the draft's forms (targeted span repair where the occurrence spans identify the flip unambiguously); if targeted repair is not safe, revert the paragraph to `stage3DraftParagraph`. This is the established auto-revert pattern (PPH-4.4/4.5).
  - **S1 fires ONLY against an established rule/lock.** If no rule or lock exists for the dyad, a Stage 4 flip is not provably wrong — do not revert. This is what preserves D-04 Window 1's legitimate harmonization (তুই → তুমি on an unlocked dyad): no rule existed yet, so S1 does not fire, and S2 (§5.7) aligns Window 2 to the harmonized value instead.
- **Rule 4.3-S2 (Cross-Window Register Alignment):** if the `Stage4CrossWindowLedger` locks a register for the paragraph's dyad and the candidate contradicts it, revert the candidate's register to the ledger value (same targeted-repair-or-draft-revert pattern).
- **Vocative repair:** if `lintParagraphDirectedPronouns` reports `vocative_name_replaced_by_kinship` on the candidate and the draft (or the rule) carries the proper name, restore the Bangla proper name in place of the kinship noun. Flag-plus-repair only where the name is established; never invent a name.
- The sanitizer must **not** touch narrative 3rd-person pronouns (`তিনি`/`সে`) — those are PPH-4.2 territory (D-08..D-14 continuity) and are out of scope here.

### 5.9 Prompt layer (soft) and wiring

Prompt changes are the soft layer only. They must not be the mechanism any test relies on:

1. **Stage 1** (`STAGE1_RESPONSE_SCHEMA` :209, `buildStage1WindowPrompt` :910): require `directedAddressRules` for every pair of characters who speak to each other (exactly one `defaultRegister` per dyad); explicitly forbid slash-separated undecided registers for a single dyad unless an explicit `allowedShiftCondition` is cited from the English text. The existing :968–970 guidance stays; the schema addition is the change.
2. **Stage 3** (`translateChunkFaithfully` :2094): inject the ledger table (§5.5) via the continuity block (§5.6).
3. **Stage 4** (`runLiteraryEditingPass` :2703): inject the `[CROSS-WINDOW REGISTER ALIGNMENT]` directive (§5.7) and the window lint guidance via `buildStage4WindowLintGuidanceBlock` (:2414) — add a directed-pronoun paragraph to the guidance block (same pattern as the PPH-4.4/4.5 additions).
4. **Stage 5** (`mergeVerificationReportWithTerminologyLint`, `lib/terminology.ts:4926`): surface `lintParagraphDirectedPronouns` findings in the verification report, same as the PPH-4.4/4.5 lint passes.

**Wiring summary:**

| Touchpoint | Change |
|---|---|
| `lib/types.ts` | New `DirectedAddressRule`, `BanglaSecondPersonRegister`, `BanglaThirdPersonRegister`; optional `directedAddressRules` on `StoryContextProfile` and `TranslationProject` |
| `lib/terminology.ts` | New `extractDialogueSecondPersonRegisterSignatures` (+ occurrence type), `lintParagraphDirectedPronouns` (+ finding type), `buildChapterDialogueRegisterLedger` (+ ledger type) |
| `lib/gemini-service.ts` | New `normalizeCharacterDirectedRegisters`; `buildCrossChunkContinuityBlock` gains the 2nd-person DIALOGUE REGISTER section; new register-scoped `Stage4CrossWindowLedger` in `runLiteraryEditingPass`; `sanitizeStage4EditedParagraph` gains S1/S2 + vocative repair; Stage 1 schema/prompt; Stage 4 guidance block paragraph |
| `lib/terminology.test.ts` | 5 new tests (T-4.3-01..05) with B-SPEC embedded as assertions |
| No other files | No changes to `lib/chunker.ts`, `app/api/translate/route.ts`, `package.json`, `tsconfig.json`, `next.config.ts`, or any prompt/glossary/manuscript file |

## §6. Tests — T-4.3-01..05 (5 new tests, total 234)

All 5 tests live in `lib/terminology.test.ts`. The acceptance suite is the command `npx tsx --test lib/chunker.test.ts lib/terminology.test.ts` = **234 tests** (212 legacy + 4 PPH-4.1 + 3 PPH-4.4 + 10 PPH-4.5 + 5 PPH-4.3). The 5 pending PPH-4.2 tests stay in the separate pending registry; they are not part of this suite and must not be shipped as failing tests (per the PPH-4.5 Addendum 1 rule: future-milestone fail-before is demonstrated behaviorally, never by shipping failing tests).

B-SPEC cases are embedded as assertions inside the Set A tests (as in PPH-4.4/4.5), not as separate test files.

### T-4.3-01 — `directed_dyad_pronoun_lock_zoya_tania` (D-04)
- `normalizeCharacterDirectedRegisters` on the Stage 1 profiles for Zoya and Tania (both `"Pronouns: সে/তার (Narrative), তুমি/তুই (Dialogue)"`) with dyads `Zoya -> Tania` and `Tania -> Zoya` returns rules locking **both directions to `তুমি`** (first-listed wins).
- Asserts: no rule carries a slash pair; both rules have `defaultRegister: 'তুমি'` and `imperativeVerbTier: 'tumi'`.
- Asserts the normalizer emits **no rule** for a character whose pronouns string is `"Uncertain / Not established in source"` (never invent).

### T-4.3-02 — `stage4_prevents_cross_window_pronoun_split` (D-04)
- Builds a `Stage4CrossWindowLedger` (or its test-level equivalent) from Window 1's harmonization (Zoya ↔ Tania = `তুমি` in [P14, P15]) and asserts Window 2's [P26, P28] candidates (`"তোর রসিদটা লাগবে?"`, `"বাটিটা দে… ওই পানিটা বাইরে ফেলিস না।"`) are flagged/aligned to `তুমি` under Rule 4.3-S2 — i.e. the ledger detects the cross-window split and the sanitizer reverts Window 2's `তুই` spans to `তুমি`.
- Asserts the ledger records the lock **after** Window 1 and that Window 2's prompt directive would carry it (the directive text contains `Zoya <-> Tania = তুমি`).

### T-4.3-03 — `directed_pronoun_ledger_pranabesh_to_girish` (D-05)
- Builds the Chapter Dialogue Register Ledger from Chunk 1 pairs (including [P15] with the explicit rule `Pranabesh Datta -> Girish Babu = আপনি`) and asserts the ledger **retains** the lock when Chunk 2 is processed (the lock is present even though [P15] is outside any 2–3 paragraph tail).
- `lintParagraphDirectedPronouns` on [P30] (`"উইলো ঝোপ আর নালার মাঝখানে তোমার সাত চেইন নিচু পাড় আছে…"`) and [P32] (`"আমরা যদি তোমার লাল দাগের ওপর খোয়ার পাথর বসাই…"`) with that rule returns a `register_violation` finding (expected `আপনি`, found `তুমি`) for each.
- Control assertion: with the rule `Girish Babu -> Nabin Sardar = তুই` + `allowedShiftCondition: "Only when addressing Nabin Sardar as 'boy' in [P20]"`, the [P20] paragraph returns **zero** findings.
- **B-4.3-P2 embedded:** ledger built from Chunk 1 [P09] (`Sen -> Mrs. Chaudhurani = আপনি`, `"আপনি কি কাল রাতে সদর দরজা বন্ধ করেছিলেন?"`) flags Chunk 3 [P41] (`"তুমি কি খামের ওপরের হাতের লেখাটা চিনতে পেরেছিলে, ম্যাডাম?"`) as a `register_violation`.
- **B-4.3-N2 embedded:** `Stationmaster -> Nitai = তুমি` on [P14] and `Nitai -> Stationmaster = আপনি` on [P15] each return **zero** findings — register is per directed edge, never per scene.

### T-4.3-04 — `kinship_and_vocative_name_preservation_sevren_tovan` (D-06)
- `buildCrossChunkContinuityBlock` with prior pairs carrying [P18] (`তুমি`/`ধরো`) and [P29] (`তোর`/`রাখ`) emits a DIALOGUE REGISTER section tracking **all three** registers (`তুই`, `তুমি`, `আপনি`) and the [P18]-vs-[P29] drift is flagged (the block or the lint reports the Sevren → Tovan inconsistency).
- `lintParagraphDirectedPronouns` on [P31] (English `"Why would they take the cradle, Sevren?"`, Bangla `"ওরা খাঁচাটা কেন নেবে, ভাই?…"`) returns a `vocative_name_replaced_by_kinship` finding with `suggestedRepair` restoring `সেভরেন`.
- Asserts [P46] (vocative `"cousin"` → bare `"ভাই"`) is flagged as a kinship violation under the rule's `lockedKinshipOrVocative` (`চাচাতো ভাই` in narrative; proper name in vocative).
- **B-4.3-P3 embedded:** English `"Check the load bearing on the west pier, Farhan," Nadia said.` / Bangla `"পশ্চিমের স্তম্ভের ভারবহন ক্ষমতাটা একটু দেখো তো, ভাই," নাদিয়া বলল।` → `vocative_name_replaced_by_kinship`, repair restores `ফারহান`.
- **B-4.3-N3 embedded:** rule `Zamindar -> Bailiff = তুমি` with `allowedShiftCondition: "Shifts to তুই when shouting 'thief' / 'get out' in [P38]"` on [P38] (`"আমার উঠোন থেকে দূর হয়ে যা, চোর কোথাকার!"`) returns **zero** findings.

### T-4.3-05 — `imperative_verb_register_signature_eso_vs_ay` (D-23; absorbs spec's T-4.3-06/07)
- `extractDialogueSecondPersonRegisterSignatures("লণ্ঠনটা কাছে নিয়ে এসো, সুবিমল,")` returns families `{tumi}` (via `এসো`); on `"লণ্ঠনটা কাছে নিয়ে আয়, সুবিমল,"` returns `{tui}` (via `আয়` in positive imperative position, §5.3 rule 4(a)).
- **Homograph guard asserted here:** `extractDialogueSecondPersonRegisterSignatures("মাসিক আয় দিয়ে পৌরসভার করটুকুই কোনোমতে ওঠে।")` returns **empty** (no `tui`) — `আয়` excluded by the noun-modifier rule, `করটুকুই` by the suffix rule. (This is the spec §9 row's "while ignoring noun 'মাসিক আয়'" requirement.)
- `sanitizeStage4EditedParagraph` on the D-23 pair (draft `এসো`, candidate `আয়`, rule `Pranabesh -> Subimal = তুমি`) returns the draft's `এসো` form — the unauthorized `এসো → আয়` mutation is reverted (Rule 4.3-S1).
- **B-4.3-P1 embedded:** draft `"ঠান্ডা বাটালিটা দাও তো, রাফি,"` / candidate `"ঠান্ডা বাটালিটা দে তো, রাফি,"` with rule `Master Harun -> Apprentice Rafi = তুমি` → sanitizer reverts `দে তো` to `দাও তো`; the signature function returns `{tumi}` on the draft and `{tui}` on the candidate.
- **B-4.3-N1 embedded:** the full N1 paragraph pair (English `"Look at the ledger, Babu Dey," … "The monthly income barely covers the municipal tax."` / Bangla `"খাতাটা দেখুন, বাবু দে," … "মাসিক আয় দিয়ে পৌরসভার করটুকুই কোনোমতে ওঠে।"`) returns **zero** findings from `lintParagraphDirectedPronouns` with rule `Clerk -> Babu Dey = আপনি` — `দেখুন` gives `{apni}`, and `দে`/`আয়`/`কর` are all excluded by the homograph guard.

## §7. Scope boundaries — what is NOT in PPH-4.3

1. **No PPH-4.2 work.** The recurring-object/prop ledger (`colander` চালনি/ঝাঝরি, `slip-bolt`, `hemp`, `climbers`, `plank table`, `copper token`, `seventy/fifty cold nights`), `deriveBaseMotifFromNumberedTerm`, the `MATERIAL_ARTIFACT_PATTERNS`, and the full `Stage4CrossWindowLedger` (props) belong to PPH-4.2 (D-08..D-14). The 4.3 ledger is register-locks only (§5.7). Any prop-ledger code in a 4.3 implementation is a scope violation.
2. **No narrative 3rd-person pronoun changes.** `তিনি`/`সে` handling (`resolveCharacterNarrativeRegister`, the 3rd-person lock in the continuity block) is untouched. The 4.3 additions are 2nd-person only.
3. **No `extractDialogueSecondPersonPronounFamilies` modification or deletion.** Stage 5 keeps calling it as-is. The new signature function is additive.
4. **No runner/config changes.** The runner's `contextWindow` (2) and the config's Stage 3 tail (3) are not changed. The ledger works on whatever `priorTranslatedPairs` the caller supplies.
5. **No test-ID additions.** T-4.3-06/07 do not exist (§1.1). The 5 pending PPH-4.2 tests stay in the pending registry.
6. **No Set C, no Protocol 3A.** Set C stays sealed; Protocol 3A is not executed.
7. **No changes to prompts/glossaries/manuscripts, no frozen-archive changes.** The frozen PPH-3 archive (`Pilot-1/PPH-4/baselines/pph3-frozen-files/`) is untouched, as in all prior milestones.

## §8. Acceptance criteria and verification procedure

**Acceptance bar (all must hold):**
1. Suite **234/234** via `npx tsx --test lib/chunker.test.ts lib/terminology.test.ts` (212 legacy + 4 + 3 + 10 + 5). No other test file, no skipped tests.
2. All 5 new tests present with the exact IDs and assertions in §6; B-SPEC 3/3 positive + 3/3 negative embedded and passing (cumulative B-SPEC 14/18 P, 15/18 N).
3. `npm run build` passes; eslint clean on all changed files.
4. Pre-change hashes match the verified post-PPH-4.5 hashes exactly; post-change hashes reported for every changed file; unmodified files match the frozen manifest; diff only the planned files.
5. Fail-before: the 5 new tests fail 0/5 on pre-PPH-4.3 code (Argon's exact run, reported with command + output), plus Muse's behavioral fail-before (§4) already confirmed.
6. Anti-hardcoding: grep for the B-SPEC proper names and defect nouns (`Rafi`, `Harun`, `Chaudhurani`, `Farhan`, `Nadia`, `Nitai`, `Zamindar`, `Bailiff`, `Subimal`, `Girish`, `Sevren`, `Tovan`, `Zoya`, `Tania`, `Babu Dey`, `চৌধুরানী`, `সেভরেন`, `ফারহান`) in `lib/*` returns only the test file and legitimate data-driven code — no executable logic keyed to a specific story, character, or B-SPEC noun. (Pre-existing PPH-4.4 comments are the only known exceptions; any new match must be explained.)
7. No scope creep per §7; no frozen-archive modification; no new `'balanced'`-style invalid type literals in tests (the deferred cleanup stays deferred — do not add new bare-`tsc` errors).
8. Implementation report follows the PPH-4.1/4.4/4.5 format: pre/post hashes, diff summary, test output, fail-before evidence, B-SPEC results, build/lint results, deviations (must be "none" or explicitly justified).

**Verification (Muse, independent):** same procedure as PPH-4.1/4.4/4.5 — verify hashes against the repo, independently reproduce 234/234, re-run behavioral spot checks on the new functions (including the N1 homograph guard and the S1/S2 distinction), check the diff scope, build + lint, anti-hardcoding grep. Then ChatGPT reviews the verification memo. Implementation is accepted only after both.

## §9. Risks and stop conditions

1. **Homograph overcorrection (highest risk).** If any negative case (especially N1) produces a false positive, or any positive case is missed because the guard is too strict, stop and report — do not loosen the guard to gain recall (§5.3 trade-off). The guard is precision-first by design; recall gaps are accepted and recorded, not patched by widening.
2. **S1/S2 confusion.** If the sanitizer reverts a legitimate harmonization (D-04 Window 1) or fails to revert an unprovoked flip (D-23), the S1 condition (only against an established rule/lock) is wrong — stop and report.
3. **Attribution guessing.** If the ledger or lint infers a speaker/addressee from an unattributed paragraph (instead of using an explicit rule), stop — that is a design violation (§5.4, §5.5).
4. **Scope creep into PPH-4.2.** Any prop/object ledger code, `deriveBaseMotifFromNumberedTerm`, or narrative-pronoun change is out of scope — stop and report.
5. **A failed subproblem stops the sequence.** The five tests are one milestone, but if the homograph guard (§5.3) cannot be made to satisfy N1 and P1 simultaneously, the milestone is not shippable — report the conflict rather than shipping a guard that fails either side.

## §10. Authorization

**NOT AUTHORIZED.** Implementation starts only on the owner's explicit authorization, milestone by milestone, after the plan has been reviewed (ChatGPT review first, as in PPH-4.5). Planning and implementation are separate. This plan authorizes nothing.

---

*Plan prepared 2026-11-14 by Muse (project lead). Governing documents: PPH-4 Final Readiness Verification (registry), PPH-4 Generalization Gate (B-SPEC), PPH-4 Engineering Specification §4 (design, with the corrections in §1). Baseline: repository commit 56fc49f, suite 229/229 independently reproduced.*
