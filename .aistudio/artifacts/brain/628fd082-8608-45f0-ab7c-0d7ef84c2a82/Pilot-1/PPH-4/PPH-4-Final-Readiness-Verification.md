# GolpoTranslate — PPH-4 Final Readiness Verification

**Document ID:** `PPH-4-Final-Readiness-Verification`  
**Audited Documents:**  
- `Pilot-1/PPH-4/PPH-4-Engineering-Specification.md` (v1.1)  
- `Pilot-1/PPH-4/PPH-4-Generalization-Gate.md` (v1.0)  
**Baseline Codebase State:** PPH-3 Frozen Implementation (`212` existing unit tests in `/lib/terminology.test.ts`; zero source, prompt, configuration, glossary, manuscript, or benchmark modifications)  
**Audit Type:** Read-Only Pre-Baseline Readiness Verification

---

## 1. Test Inventory Reconciliation & Authoritative Test Registry

### 1.1 Root Cause of the `25` vs. `27` Discrepancy in `PPH-4-Engineering-Specification.md`

An audit of `Pilot-1/PPH-4/PPH-4-Engineering-Specification.md` and `Pilot-1/PPH-4/PPH-4-Generalization-Gate.md` identified three internal numbering discrepancies across sections:

1. **Section 7.4 Prose Count (`"25 new deterministic unit tests"`) vs. Section 8.2 Milestone Sums (`27 new tests` $\rightarrow$ `239 total`):**
   - In Section 7.4 of `PPH-4-Engineering-Specification.md`, the prose summary stated `"totaling 25 new deterministic unit tests"`, which was an un-updated draft count written before `T-4.4-03` (Stage 4 window glossary filtering for `story-02 [P01–P20]`) and `T-4.3-05` (`D-23`: Stage 4 imperative verb register drop `এসো -> আয়` in `story-04 [P37]`) were added to the milestone breakdown in Section 8.2.
   - In Section 8.2, the milestone test counts correctly summed to **`27` new Set A tests** (`4 + 3 + 10 + 5 + 5 = 27`), yielding **`212 + 27 = 239` total tests**.
2. **Section 1.2 vs. Section 8.2 / Section 9 ID Numbering Drift in `PPH-4.3` and `PPH-4.2`:**
   - In Section 1.2 (Master Defect Table), `PPH-4.3` listed IDs up to `T-4.3-07` and `PPH-4.2` listed IDs up to `T-4.2-07`, whereas Section 8.2 and Section 9 consolidated `PPH-4.3` into `5` tests (`T-4.3-01` .. `T-4.3-05`) and `PPH-4.2` into `5` tests (`T-4.2-01` .. `T-4.2-05`), leaving a stray `T-4.2-05 / T-4.2-06` label in row `D-14` of Section 9.
3. **Section 2.2 of `PPH-4-Generalization-Gate.md` (`Set B-SPEC` Table Row Count `33` vs. Header Count `36`):**
   - Section 2 and Section 6.1 of `PPH-4-Generalization-Gate.md` specified **`36` `Set B-SPEC` tests** (`18 Positive` + `18 Negative`), while the markdown tables in Section 2.2 listed all `18` Positive cases (`4 + 4 + 3 + 2 + 5 = 18`) but only `15` Negative rows (`3 + 3 + 3 + 2 + 4 = 15`), omitting `B-4.4-N3`, `B-4.5B-N2`, and `B-4.5C-N2`, and contained a typo in `B-4.1-P3` (`"four grains and三十-five thousandths"` instead of `"four grains and thirty-five thousandths"`).

---

### 1.2 Single Authoritative Test Inventory (Supersedes All Prior Counts)

The tables below establish the **single, authoritative test inventory** for PPH-4.

#### A. Master Summary by Test Suite & Milestone

| Milestone / Suite | Execution Order | Legacy Baseline Tests | **Set A** (Known Regressions — `[SEEN]`) | Cumulative Total (`Baseline + Set A`) | **Set B-SPEC** Positive (`[DISCLOSED]`) | **Set B-SPEC** Negative (`[DISCLOSED]`) | **Set B-SPEC** Total | Cumulative Total (`Baseline + Set A + Set B-SPEC`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **PPH-3 Frozen Baseline** | Pre-PPH-4 | `212` | `0` | **`212`** | `0` | `0` | `0` | **`212`** |
| **Milestone `PPH-4.1`** (Literals & Measurements) | Step 1 | — | `+4` (`T-4.1-01..04`) | **`216`** | `+4` (`B-4.1-P1..P4`) | `+3` (`B-4.1-N1..N3`) | `+7` | **`223`** |
| **Milestone `PPH-4.4`** (Compound-Noun Boundaries) | Step 2 | — | `+3` (`T-4.4-01..03`) | **`219`** | `+2` (`B-4.4-P1..P2`) | `+3` (`B-4.4-N1..N3`) | `+5` | **`231`** |
| **Milestone `PPH-4.5`** (Stage 4 QC: `4.5A`, `4.5B`, `4.5C`) | Step 3 | — | `+10` (`T-4.5A-01..02`, `T-4.5B-01..02`, `T-4.5C-01..06`) | **`229`** | `+5` (`B-4.5A-P1..P2`, `B-4.5B-P1..P2`, `B-4.5C-P1`) | `+6` (`B-4.5A-N1..N2`, `B-4.5B-N1..N2`, `B-4.5C-N1..N2`) | `+11` | **`252`** |
| **Milestone `PPH-4.3`** (Directed Pronouns & Kinship) | Step 4 | — | `+5` (`T-4.3-01..05`) | **`234`** | `+3` (`B-4.3-P1..P3`) | `+3` (`B-4.3-N1..N3`) | `+6` | **`263`** |
| **Milestone `PPH-4.2`** (Cross-Chunk & Window Continuity) | Step 5 | — | `+5` (`T-4.2-01..05`) | **`239`** | `+4` (`B-4.2-P1..P4`) | `+3` (`B-4.2-N1..N3`) | `+7` | **`275`** |
| **Authoritative Total** | **Final** | **`212`** | **`27`** | **`239`** | **`18`** | **`18`** | **`36`** | **`275`** |

---

#### B. Authoritative Registry of All `27` Set A Known Regression Tests (`[SEEN — PILOT 1 / 1.5]`)

Every one of the `27` Set A tests has a unique ID and maps cleanly to its Pilot 1 / Pilot 1.5 defect(s):

| Milestone | Authoritative Test ID | Mapped Defect ID(s) | Story & Paragraph(s) | Exact Deterministic Assertion |
| :--- | :--- | :--- | :--- | :--- |
| **`PPH-4.1`** (4 tests) | **`T-4.1-01`** | `D-01` | `story-03 [P32]` | `extractVerbatimProtectedSpans` extracts `]]]]]]77777ggggg` and `lintParagraphNumericalConsistency` flags `*]]]]]]৪০০ggggg*` even when `400` (`চারশো`) is present earlier in `[P32]`. |
| **`PPH-4.1`** | **`T-4.1-02`** | `D-01` | `story-03 [P32]` | `sanitizeStage4EditedParagraph` deterministically restores Stage 3's `*]]]]]]77777ggggg*` when Stage 4 produces `*]]]]]]৪০০ggggg*`, while preserving Stage 4's valid prose edits in `[P32]`. |
| **`PPH-4.1`** | **`T-4.1-03`** | `D-02` | `story-04 [P02]` | `parseEnglishNumericalExpressions` parses `"seven inches and ninety-two hundredths"` as a fractional measurement (`7` and `92/100`), and `lintParagraphNumericalConsistency` flags `"সাত ইঞ্চি এবং ৯২ শতাংশের ব্যবধান"` with `code: 'measurement_unit_distortion'`. |
| **`PPH-4.1`** | **`T-4.1-04`** | `D-02` | `story-04 [P02]` | `lintParagraphNumericalConsistency` passes valid fractional and decimal Bangla renderings of `story-04 [P02]` (`"সাত ইঞ্চি এবং এক ইঞ্চির একশো ভাগের বিরানব্বই ভাগ"`, `"সাত দশমিক নয় দুই ইঞ্চি"`) AND passes legitimate percentages (`"চারশো শতাংশ"` for `"four hundred percent"` in `story-03 [P32]`). |
| **`PPH-4.4`** (3 tests) | **`T-4.4-01`** | `D-03` | `story-02 [P11, P41]` | `detectSiblingCompoundCollisions` detects `"Sylhet timber lease"` (`[P11]`) and `"timber brokerage"` (`[P41]`) as sibling compounds colliding with glossary item `"timber trust -> টিম্বার ট্রাস্ট"`, and `lintParagraphTerminology` flags `"টিম্বার ট্রাস্ট"` in `[P11]` and `[P41]` with `code: 'compound_headword_bleed'`. |
| **`PPH-4.4`** | **`T-4.4-02`** | `D-03` | `story-02 [P11]` | `sanitizeStage4EditedParagraph` deterministically rejects Stage 4's `"সিলেটের টিম্বার ট্রাস্টের"` in `story-02 [P11]` and restores Stage 3's accurate `"সিলেটের কাঠের ইজারার"`. |
| **`PPH-4.4`** | **`T-4.4-03`** | `D-03` | `story-02 [P01–P20]` vs. `[P30, P31, P48]` | Window-scoped glossary filtering (`filterGlossaryForChunk` applied to Stage 4 windows) excludes `"timber trust -> টিম্বার ট্রাস্ট"` from `story-02` Window 1 (`[P01–P20]`) while including it in windows containing `[P30, P31, P48]`. |
| **`PPH-4.5A`** (2 tests) | **`T-4.5A-01`** | `D-07` | `story-05 [P34]` | `findUngroundedInlineOrDoublets` flags stem-repeat hesitation `"ভাঁজ করা ক্যানভাস বা ক্যানভাসের ঝাঁপগুলো"` on `story-05 [P34]` (`"folded canvas shutters"`), and `resolveUngroundedInlineOrDoublets` / `sanitizeStage4EditedParagraph` collapses it to `"ভাঁজ করা ক্যানভাসের ঝাঁপগুলো"`. |
| **`PPH-4.5A`** | **`T-4.5A-02`** | `D-07` | `story-02 [P10]`, `story-05 [P11]` | `findUngroundedInlineOrDoublets` flags loanword+gloss doublets `"একটা নার্ভাস টিক বা কাঁপুনি"` (`story-02 [P10]`) and `"লোহার দোলনা বা ক্র্যাডল"` (`story-05 [P11]` Stage 3) when English lacks `"or"`, and collapses them to single renderings while leaving legitimate English `"or"` sentences untouched. |
| **`PPH-4.5B`** (2 tests) | **`T-4.5B-01`** | `D-21` | `story-02 [P10]` vs. `[P50]` | `lintParagraphHomophoneAndTypoCollisions` flags `"ম্যাকিন্টশের পশমি কফিতে"` on `story-02 [P10]` (`"woollen cuff of his mackintosh"`) and repairs it to `"ম্যাকিন্টশের পশমি আস্তিনে"`, while passing `[P50]` (`"কোটের পশমি হাতার আস্তিনটা"`). |
| **`PPH-4.5B`** | **`T-4.5B-02`** | `D-21` (sub) | `story-02 [P38]` vs. `[P53]` | `lintParagraphHomophoneAndTypoCollisions` flags aspiration typo `"পকেট-ছাকু"` on `story-02 [P38]` (`"pocket-knife"`) and normalizes it to `"পকেট-চাকু"` (matching `[P53]`). |
| **`PPH-4.5C`** (6 tests) | **`T-4.5C-01`** | `D-15` | `story-02 [P25]` | `lintParagraphContextualVocabulary` (`CV-01`) flags `"আমি ছোট খাতা থেকে হিসাবের অঙ্কগুলো লিখে দিয়েছিলাম"` for `"I dictated the figures from the small ledger"` and passes `"মুখে বলে লিখে দিয়েছিলাম"` / `"বলে দিয়েছিলাম"`. |
| **`PPH-4.5C`** | **`T-4.5C-02`** | `D-16` | `story-02 [P32]` | `lintParagraphContextualVocabulary` (`CV-02`) flags `"হারিকেন লণ্ঠন নিয়ে লুকিয়ে ছিলেন"` for `"had lingered with a hurricane lantern"` and passes `"দাঁড়িয়ে ছিলেন"` / `"অপেক্ষা করছিলেন"`. |
| **`PPH-4.5C`** | **`T-4.5C-03`** | `D-17` | `story-04 [P02]` | `lintParagraphContextualVocabulary` (`CV-03`) flags `"ওজন ও মেজাজে"` for `"three iron boundary-pins ... distinct in weight and temper from the bazaar iron"` and repairs it in `sanitizeStage4EditedParagraph` to `"ওজন ও কাঠিন্যে"`. |
| **`PPH-4.5C`** | **`T-4.5C-04`** | `D-18` | `story-05 [P39]` | `lintParagraphContextualVocabulary` (`CV-05`) flags Stage 4's `"প্রচণ্ড, হাড়-জ্বালানো গরম"` for `"fierce, bone-dry heat"` (where `"শুষ্ক"` was dropped), and `sanitizeStage4EditedParagraph` restores Stage 3's `"শুষ্ক"`. |
| **`PPH-4.5C`** | **`T-4.5C-05`** | `D-19` | `story-03 [P19]` | `lintParagraphContextualVocabulary` (`CV-06`) flags formal `"দয়া করে"` for WhatsApp notification `"Need corrected PDF before 11am tomorrow pls."` and normalizes it in `sanitizeStage4EditedParagraph` to `"প্লিজ"`. |
| **`PPH-4.5C`** | **`T-4.5C-06`** | `D-22` | `story-05 [P07, P11, P38]` | `sanitizeSpecialistFalseFriendTranslation` (Stage 1) and `lintParagraphContextualVocabulary` (`CV-04`) reject `"কাঁচ-প্রতিষ্ঠাতারা"` / `"প্রতিষ্ঠাতা-চিহ্ন"` for `"glass-founders"` / `"founder-mark"` and enforce `"কাঁচ-ঢালাইকর"` / `"ঢালাই-চিহ্ন"`. |
| **`PPH-4.3`** (5 tests) | **`T-4.3-01`** | `D-04` | `story-03 [P14, P15]` vs. `[P26, P28]` | `normalizeCharacterDirectedRegisters` resolves Stage 1's dual `"তুমি/তুই (Dialogue)"` on peer dyad `Zoya <-> Tania` to a single canonical register lock. |
| **`PPH-4.3`** | **`T-4.3-02`** | `D-04` | `story-03 [P14, P15]` vs. `[P26, P28]` | `Stage4CrossWindowLedger` and `lintParagraphDirectedPronouns` detect the cross-window register split between Window 1 (`তুমি` in `[P14, P15]`) and Window 2 (`তুই/তোর/দে/ফেলিস না` in `[P26, P28]`) and enforce a single register across both windows. |
| **`PPH-4.3`** | **`T-4.3-03`** | `D-05` | `story-04 [P15]` vs. `[P30, P32]` (and `[P20]`) | Cumulative Chapter Dialogue Register Ledger locks `Pranabesh -> Girish Babu = আপনি` from Chunk 1 `[P15]` (even outside the 3-paragraph tail), flags `"তোমার"` in Chunk 2 `[P30, P32]`, and permits `Girish Babu -> Nabin Sardar = তুই` in `[P20]` (`"boy"`). |
| **`PPH-4.3`** | **`T-4.3-04`** | `D-06` | `story-05 [P18, P28, P29, P31, P46]` | `buildCrossChunkContinuityBlock` tracks `তুই` (`hasTui`) alongside `তুমি` and `আপনি`, flags `[P18]` (`তুমি/ধরো`) vs. `[P29]` (`তোর/রাখ`) drift between Sevren and Tovan, and flags replacing explicit vocative proper name `"Sevren"` with `"ভাই"` in `[P31]`. |
| **`PPH-4.3`** | **`T-4.3-05`** | `D-23` | `story-04 [P04]` vs. `[P37]` | `extractDialogueSecondPersonRegisterSignatures` identifies `tumi` in Stage 3's `"লণ্ঠনটা কাছে নিয়ে এসো, সুবিমল"` and `tui` in Stage 4's `"লণ্ঠনটা কাছে নিয়ে আয়, সুবিমল"`, and `sanitizeStage4EditedParagraph` deterministically reverts `"নিয়ে আয়"` back to `"নিয়ে এসো"`. |
| **`PPH-4.2`** (5 tests) | **`T-4.2-01`** | `D-08` | `story-03 [P10, P15]` vs. `[P28]` | `KNOWN_EQUIVALENT_CLUSTERS` (`colander`: `ঝাঝরি/চালনি`) and `Stage4CrossWindowLedger` detect Stage 4's cross-window split (`"ঝাঝরি"` in `[P10, P15]` vs. `"চালনিটা"` in `[P28]`) and preserve Stage 3's chapter-wide consistency or align Window 2. |
| **`PPH-4.2`** | **`T-4.2-02`** | `D-09` | `story-02 [P08, P12]` vs. `[P43, P51]` | `extractCumulativeContinuityEntries` extracts `"slip-bolt"` from Chunk 1 (`[P08, P12]`) when preparing Chunk 3 (`[P43, P51]`) despite zero occurrences in Chunk 2, and `lintChapterTerminology` flags `"স্লিপ-বোল্ট"` vs. `"ছিটকিনি"`. |
| **`PPH-4.2`** | **`T-4.2-03`** | `D-10`, `D-11` | `story-04 [P01, P09, P26, P51]` & `[P17, P25, P35, P49]` | `extractRecurringConcreteNounPhrases` & `KNOWN_EQUIVALENT_CLUSTERS` flag `"তক্তপোষ"` vs. `"কাঠের টেবিল"` for `"plank table"`, and `MATERIAL_ARTIFACT_PATTERNS` flags color `"তামা রঙের টোকেন"` (`[P17]`) / `"তামাটে গোল চাকতিটা"` (`[P25]`) vs. material `"তামার"` (`[P35, P49]`) for `"copper token / copper disc"`. |
| **`PPH-4.2`** | **`T-4.2-04`** | `D-12`, `D-13` | `story-05 [P01, P15 -> P40]` & `[P06 -> P43]` | `extractCumulativeContinuityEntries` and `KNOWN_EQUIVALENT_CLUSTERS` track material `"hemp"` (`পাটশন` vs. `পাট`) and role noun `"climbers"` (`পাহাড়ে চড়া মানুষদের` vs. `পর্বতারোহীরা`) from Chunk 1 to Chunk 3 across non-adjacent chunks and flag the splits. |
| **`PPH-4.2`** | **`T-4.2-05`** | `D-14` | `story-01 [P08, P33]` vs. `[P55]` | `deriveBaseMotifFromNumberedTerm` derives `"cold nights -> হিমরাত"` from Stage 1's `"seventy cold nights -> সত্তরটা হিমরাত"`, matches `"fifty cold nights"` in Chunk 3 `[P55]` via `filterGlossaryForChunk`, and flags `"পঞ্চাশটা ঠান্ডা রাত"`. |

---

#### C. Authoritative Registry of All `36` Set B-SPEC Disclosed Challenge Tests (`18` Positive + `18` Negative)

To resolve the `33` vs. `36` row discrepancy in Section 2.2 of `PPH-4-Generalization-Gate.md` and correct the typo in `B-4.1-P3`, the complete 36-test `Set B-SPEC` registry is locked as follows:

- **Milestone `PPH-4.1` (`7` tests = `4` Positive + `3` Negative):**
  - Positive: `B-4.1-P1` (`#ZX//90909-kk#` vs. `#ZX//৮০-kk#`), `B-4.1-P2` (`4444xYz99` vs. `4444xYz১৫`), `B-4.1-P3` (corrected English string: `"The apothecary measured out four grains and thirty-five thousandths of white arsenic onto the horn pan, scarcely three eighths of a dram in all."` $\rightarrow$ flags `"৩৫ শতাংশ"`), `B-4.1-P4` (`"six tenths of a millimetre"` $\rightarrow$ flags `"ছয় শতাংশ মিলিমিটারের"`).
  - Negative: `B-4.1-N1` (legitimate `"twelve and a half percent"` + italicized internal thought `*Why did Father ever sign that deed?*`), `B-4.1-N2` (legitimate `6:30pm`, `3rd`, `1970s`), `B-4.1-N3` (legitimate Bengal land-area `"fourteen decimals of high orchard land"` $\rightarrow$ `"চৌদ্দ শতাংশ"`).
- **Milestone `PPH-4.4` (`5` tests = `2` Positive + `3` Negative):**
  - Positive: `B-4.4-P1` (`"salt syndicate"` bleeding into `"salt pans"` / `"salt tariff"`), `B-4.4-P2` (`"Tea Board"` bleeding into `"tea auctions"` in the same paragraph).
  - Negative: `B-4.4-N1` (registered alias `"Port Commissioners"` for `"Calcutta Port Commissioners"`), `B-4.4-N2` (`"salt syndicate"` + accurately translated `"salt barge -> লবণের বজরা"` in the same paragraph), **`B-4.4-N3`** *(explicitly added to complete the 18th negative slot)*: Unrelated single-word modifier occurrence (`"He sprinkled salt on the boiled potatoes"` $\rightarrow$ `"সে সেদ্ধ আলুতে লবণ ছিটিয়ে দিল"`) when `"salt syndicate"` is in the glossary—must pass with zero false positives.
- **Milestone `PPH-4.5` (`11` tests = `5` Positive + `6` Negative):**
  - Positive: `B-4.5A-P1` (`"স্লেট বা স্লেটের খড়খড়িটা"` for `"heavy slate louver"`), `B-4.5A-P2` (`"দোলকের বব বা পিন্ডটার"` for `"pendulum bob"`), `B-4.5B-P1` (`"সুতির ছেঁড়া কফিতে"` for `"frayed linen cuff"`), `B-4.5B-P2` (`"কয়েন"` and `"ছাকু"` for `"corner quoin"` and `"clasp-knife"`), `B-4.5C-P1` (`"ঘণ্টা-প্রতিষ্ঠাতা"`, `"মেজাজ"`, `"লুকিয়ে ছিল"`, `"লিখে দেবেন"` for `"bell-founder"`, `"temper of the bronze rim"`, `"lingered"`, `"dictate"`).
  - Negative: `B-4.5A-N1` (legitimate `"Whether it was slate or shingled cedar ... one or two rafters"`), `B-4.5A-N2` (idiomatic rhetorical `"কারই বা কী আসে যায়"`), `B-4.5B-N1` (both `"black coffee"` and `"white cuff"` in the same sentence: `"এক ফোঁটা কালো কফি পিরিচ উপচে পড়ে তার শার্টের সাদা আস্তিনে দাগ ফেলে দিল"`), **`B-4.5B-N2`** *(explicitly added)*: Legitimate Bangla `"ছাঁকনি"` / `"ছাঁকা"` when English has `"tea-strainer"` alongside `"bread-knife"` (`"রুটি কাটার চাকুটা রেখে সে চায়ের ছাঁকনিটা তুলল"`), `B-4.5C-N1` (ordinary `"founder of the orphanage"`, `"lost his temper"`, `"hidden"`, spoken `"Please"`), **`B-4.5C-N2`** *(explicitly added)*: Metaphorical/climatic `"fierce heat"` without `"bone-dry"` (`"The noon sun poured a fierce heat over the tin roof"` $\rightarrow$ `"দুপুরের রোদ টিনের চালের ওপর প্রচণ্ড গরম ঢেলে দিচ্ছিল"`)—must not falsely demand `"শুষ্ক"`.
- **Milestone `PPH-4.3` (`6` tests = `3` Positive + `3` Negative):**
  - Positive: `B-4.3-P1` (`"ঠান্ডা বাটালিটা দাও তো, রাফি"` corrupted in Stage 4 to `"দে তো, রাফি"`), `B-4.3-P2` (`Sen -> Mrs. Chaudhurani = আপনি` in Chunk 1 drifting to `"তুমি"` in Chunk 3), `B-4.3-P3` (colleague vocative `"Farhan"` erased and replaced by `"ভাই"`).
  - Negative: `B-4.3-N1` (homographs `"বাবু দে"`, `"মাসিক আয়"`, `"পৌরসভার কর"` inside `আপনি` dialogue), `B-4.3-N2` (intentional asymmetric dialogue `Stationmaster -> Nitai = তুমি` and `Nitai -> Stationmaster = আপনি` in adjacent paragraphs), `B-4.3-N3` (explicitly permitted emotional shift `allowedShiftCondition` on `"Get out of my courtyard, you thief!"`).
- **Milestone `PPH-4.2` (`7` tests = `4` Positive + `3` Negative):**
  - Positive: `B-4.2-P1` (`"brass mortar"`: Chunk 1 `"হামানদিস্তা"` vs. Chunk 3 `"খল"` with zero occurrences in Chunk 2), `B-4.2-P2` (Stage 4 cross-window split on `"wire sieve"`: Window 1 `"তারের চালনি"` vs. Window 2 `"তারের ছাঁকনি"` when Stage 3 was 100% consistent), `B-4.2-P3` (numbered motif `"twelve monsoon tides -> বারোটা বর্ষার জোয়ার"` matching `"nine monsoon tides"`), `B-4.2-P4` (material adjunct `"silver coin"` flagging color `"রুপালি মুদ্রা"` instead of `"রুপোর মুদ্রা"`).
  - Negative: `B-4.2-N1` (material `"copper coin -> তামার মুদ্রা"` in `[P05]` vs. legitimate color `"copper-colored cloud bank -> তামাটে মেঘের স্তূপ"` in `[P18]`), `B-4.2-N2` (proper tavern name `"Three Brothers"` must not strip numeral to match `"Two brothers walked down the lane"`), `B-4.2-N3` (polysemous single word `"board"`: `"wooden board ... pawns -> দাবা-বোর্ড"` vs. `"loose board creaked -> আলগা তক্তা"`).

---

## 2. Evaluation Independence & Provenance Classification

To eliminate any ambiguity regarding test visibility or contamination, the four evaluation sets are classified as follows:

| Evaluation Set | Authoritative Classification | Seen by Argon Prior to Code Freeze? | Can Be Claimed as an "Unseen" Test Set? | Role in PPH-4 Gate |
| :--- | :--- | :---: | :---: | :--- |
| **Set A** (`27` tests: `T-4.1-01` .. `T-4.2-05`) | **Known Regression Examples** (Derived directly from Pilot 1 & Pilot 1.5 defects) | **YES** | **NO** | Verifies that all 22 documented Pilot 1 / Pilot 1.5 defects fail before PPH-4 and pass after PPH-4. |
| **Set B-SPEC** (`36` tests: `18` Positive + `18` Negative) | **Disclosed Challenge Examples Authored During Specification Session** | **YES** (Authored by Argon while writing `PPH-4-Generalization-Gate.md`) | **NO — Explicitly Confirmed NOT Unseen** | Verifies structural rule design across diverse synthetic cases and enforces the `0%` false-positive floor on 18 negative counter-factuals, subject to a `git diff` Anti-Hardcoding Audit confirming none of `Set B-SPEC`'s surface nouns/numbers are hardcoded in `/lib/*`. |
| **Set B-HOLD** ($N_{\text{hold}}^{+}$ Positive + $N_{\text{hold}}^{-}$ Negative fixtures) | **Externally Supplied, Hidden Challenge Fixtures** | **NO** (Held outside workspace by user until after PPH-4 code freeze) | **YES (Unseen Deterministic Challenge Set)** | Provides a true blind test of deterministic function generalization after PPH-4 implementation is frozen. |
| **Set C** ($K \ge 5$ full literary stories across genres) | **Externally Held, Sealed Literary Manuscripts** | **NO** (Prepared and held outside the development environment by human evaluator) | **YES (Sealed End-to-End Literary Benchmark)** | Measures true end-to-end generalization across unseen stories via pre-PPH-4 vs. post-PPH-4 translation and independent native Bangla human review. |

**Explicit Confirmation:** `Set B-SPEC` is **never** represented or counted as an unseen test set. In all PPH-4 reports, `Set B-SPEC` results must be labeled **`Disclosed Specification Challenge Suite (Set B-SPEC)`**, strictly separated from **`Externally Held Hidden Challenge Fixtures (Set B-HOLD)`** and **`Sealed Literary Evaluation Corpus (Set C)`**.

---

## 3. Mathematical Definitions of All Acceptance Thresholds

Let:
- $N_{\text{base}} = 212$ be the number of legacy unit tests in `/lib/terminology.test.ts` (`PPH-1`..`PPH-3`).
- $N_{\text{Set A}} = 27$ be the number of Known Regression unit tests in Set A.
- $N_{\text{B-SPEC}}^{+} = 18$ and $N_{\text{B-SPEC}}^{-} = 18$ be the number of Positive and Negative challenge tests in `Set B-SPEC`.
- $N_{\text{B-HOLD}}^{+}$ and $N_{\text{B-HOLD}}^{-}$ be the number of Positive and Negative challenge fixtures in externally supplied `Set B-HOLD` (when provided at freeze, with $N_{\text{B-HOLD}}^{+} \ge 1, N_{\text{B-HOLD}}^{-} \ge 1$).
- $K \ge 5$ be the number of stories in Sealed Set C, indexed by $s \in \{1, \dots, K\}$.

### 3.1 Deterministic Safeguard Equations

1. **Legacy Baseline Pass Rate ($\text{PR}_{\text{base}}$):**
   $$\text{PR}_{\text{base}} = \frac{\text{Number of Passing Legacy Tests}}{N_{\text{base}}} = \frac{P_{\text{base}}}{212}$$
   - **Hard Gate:** $\text{PR}_{\text{base}} = 1.000 \quad (212 / 212 = 100\%)$.

2. **Known Regression Pass Rate ($\text{PR}_{\text{Set A}}$):**
   - **Pre-Implementation Requirement (Fail-Before Verification):** Let $P_{\text{Set A}}^{\text{pre}}$ be the number of Set A defect-detection assertions that pass on the unmodified PPH-3 codebase. Every Set A test must fail its defect-protection assertion before implementation ($P_{\text{Set A}}^{\text{pre}} = 0$).
   - **Post-Implementation Pass Rate:**
     $$\text{PR}_{\text{Set A}}^{\text{post}} = \frac{P_{\text{Set A}}^{\text{post}}}{N_{\text{Set A}}} = \frac{P_{\text{Set A}}^{\text{post}}}{27}$$
   - **Hard Gate:** $\text{PR}_{\text{Set A}}^{\text{post}} = 1.000 \quad (27 / 27 = 100\%)$.

3. **Disclosed Challenge Positive Pass Rate ($\text{PR}_{\text{B-SPEC}}^{+}$):**
   $$\text{PR}_{\text{B-SPEC}}^{+} = \frac{\text{Number of Passing Positive Tests in Set B-SPEC}}{N_{\text{B-SPEC}}^{+}} = \frac{P_{\text{B-SPEC}}^{+}}{18}$$
   - **Hard Gate:** $\text{PR}_{\text{B-SPEC}}^{+} = 1.000 \quad (18 / 18 = 100\%)$, with $0$ surface nouns from `Set B-SPEC` hardcoded in `/lib/*`.

4. **Unseen Hidden Challenge Positive Pass Rate ($\text{PR}_{\text{B-HOLD}}^{+}$):**
   $$\text{PR}_{\text{B-HOLD}}^{+} = \frac{\text{Number of Passing Positive Fixtures in Set B-HOLD}}{N_{\text{B-HOLD}}^{+}}$$
   - **Hard Gate:** $\text{PR}_{\text{B-HOLD}}^{+} \ge 0.900 \quad (\ge 90.0\%)$.

5. **Deterministic False-Positive Rate ($\text{FPR}_{\text{B-SPEC}}$ and $\text{FPR}_{\text{B-HOLD}}$):**
   A **False Positive** on a negative counter-factual test occurs if a PPH-4 linter emits any warning/error on a valid translation OR if a PPH-4 sanitizer alters a valid Bangla passage. Let $F_{\text{B-SPEC}}^{-}$ and $F_{\text{B-HOLD}}^{-}$ be the count of negative guard cases that suffer a false lint flag or unwanted text alteration:
   $$\text{FPR}_{\text{B-SPEC}} = \frac{F_{\text{B-SPEC}}^{-}}{N_{\text{B-SPEC}}^{-}} = \frac{F_{\text{B-SPEC}}^{-}}{18}, \qquad \text{FPR}_{\text{B-HOLD}} = \frac{F_{\text{B-HOLD}}^{-}}{N_{\text{B-HOLD}}^{-}}$$
   - **Hard Gate:** $\text{FPR}_{\text{B-SPEC}} = 0.000 \quad (0 / 18 = 0\%)$ and $\text{FPR}_{\text{B-HOLD}} = 0.000 \quad (0\%)$.

---

### 3.2 Sealed Corpus (Set C) Literary Evaluation Equations

For each story $s \in \{1, \dots, K\}$ in Set C, an independent native Bangla literary evaluator scores both the **Pre-PPH-4 Baseline Translation ($\text{pre}$)** and the **Post-PPH-4 Translation ($\text{post}$)** across the 8 standard rubric dimensions $d \in \{1, \dots, 8\}$ on a $[1.00, 5.00]$ scale:
- $d_1$: Meaning Fidelity
- $d_2$: Prose Naturalness
- $d_3$: Authorial Voice & Cadence
- $d_4$: Character & Dialogue Register
- $d_5$: Worldbuilding & Terminology Continuity
- $d_6$: Cross-Chunk Narrative Cohesion
- $d_7$: Stage 4 Editorial Polish
- $d_8$: Overall Publication Readiness

1. **Targeted Major & Moderate Defect Reduction Rate ($\text{DR}_{\text{Set C}}^{\text{target}}$):**
   Let $D_{\text{target}}^{\text{pre}}$ and $D_{\text{target}}^{\text{post}}$ be the total number of **Major + Moderate** defects across all $K$ stories of Set C belonging to the five PPH-4 target defect classes (`4.1` Literal/Measurement, `4.2` Continuity, `4.3` Directed Pronoun/Kinship, `4.4` Compound Boundary, `4.5` Stage 4 Hesitation/Homophone/Contextual Vocab):
   $$\text{DR}_{\text{Set C}}^{\text{target}} = \begin{cases} \dfrac{D_{\text{target}}^{\text{pre}} - D_{\text{target}}^{\text{post}}}{D_{\text{target}}^{\text{pre}}} & \text{if } D_{\text{target}}^{\text{pre}} > 0 \\[8pt] 1.000 & \text{if } D_{\text{target}}^{\text{pre}} = 0 \text{ and } D_{\text{target}}^{\text{post}} = 0 \\[8pt] -\infty \text{ (FAIL)} & \text{if } D_{\text{target}}^{\text{pre}} = 0 \text{ and } D_{\text{target}}^{\text{post}} > 0 \end{cases}$$
   - **Hard Gate:** $\text{DR}_{\text{Set C}}^{\text{target}} \ge 0.750 \quad (\ge 75.0\% \text{ reduction})$, AND total catastrophic literal/numeric/compound/stem-repeat Major defects $M_{\text{cat}}^{\text{post}} = 0$.

2. **Corpus Literary-Quality Mean ($\mu_{\text{Set C}}^{\text{post}}$):**
   For each story $s$, the story composite score is the arithmetic mean of its 8 rubric dimensions:
   $$S_s^{\text{post}} = \frac{1}{8} \sum_{j=1}^{8} R_{s, d_j}^{\text{post}}, \qquad \mu_{\text{Set C}}^{\text{post}} = \frac{1}{K} \sum_{s=1}^{K} S_s^{\text{post}}$$
   - **Hard Gate:** $\mu_{\text{Set C}}^{\text{post}} \ge 4.50 \text{ out of } 5.00$, AND overall corpus delta $\Delta_{\text{Corpus}} = \mu_{\text{Set C}}^{\text{post}} - \mu_{\text{Set C}}^{\text{pre}} \ge 0.00$.

3. **Prose Naturalness Delta ($\Delta_{\text{Nat}}$) and Authorial Voice Delta ($\Delta_{\text{Voice}}$):**
   Let $\bar{R}_{\text{Nat}}^{\text{pre}} = \frac{1}{K}\sum_{s=1}^{K} R_{s, d_2}^{\text{pre}}$ and $\bar{R}_{\text{Nat}}^{\text{post}} = \frac{1}{K}\sum_{s=1}^{K} R_{s, d_2}^{\text{post}}$ be the corpus-mean Prose Naturalness scores, and let $\bar{R}_{\text{Voice}}^{\text{pre}} = \frac{1}{K}\sum_{s=1}^{K} R_{s, d_3}^{\text{pre}}$ and $\bar{R}_{\text{Voice}}^{\text{post}} = \frac{1}{K}\sum_{s=1}^{K} R_{s, d_3}^{\text{post}}$ be the corpus-mean Authorial Voice scores:
   $$\Delta_{\text{Nat}} = \bar{R}_{\text{Nat}}^{\text{post}} - \bar{R}_{\text{Nat}}^{\text{pre}}, \qquad \Delta_{\text{Voice}} = \bar{R}_{\text{Voice}}^{\text{post}} - \bar{R}_{\text{Voice}}^{\text{pre}}$$
   - **Hard Gate:** $\Delta_{\text{Nat}} \ge 0.00$ and $\Delta_{\text{Voice}} \ge 0.00$ (confirming that deterministic safeguards do not degrade literary naturalness or authorial voice).

4. **Set C Overcorrection & Newly Introduced Defect Ceiling ($R_{\text{new}}^{\text{Major}}, R_{\text{new}}^{\text{Mod}}$):**
   Let $R_{\text{new}}^{\text{Major}}$ and $R_{\text{new}}^{\text{Mod}}$ be the count of paragraphs across all $K$ stories of Set C where the Pre-PPH-4 baseline translation was accurate and a PPH-4 rule or prompt change introduced a new Major or Moderate defect:
   - **Hard Gate:** $R_{\text{new}}^{\text{Major}} = 0$ and $R_{\text{new}}^{\text{Mod}} \le 1$ across the entire $K$-story Set C corpus.

---

## 4. Exact Procedure for PPH-3 Baseline Execution (To Be Run Upon Authorization)

**Truthful Execution Disclosure:** No PPH-3 baseline execution for PPH-4 is claimed to be completed in this planning turn. Upon receiving explicit authorization to execute the PPH-3 Baseline (or at the start of PPH-4 execution), the following exact 6-step procedure must be executed and archived under `Pilot-1/PPH-4/baselines/`:

### Step 1: Record the Frozen PPH-3 Source Manifest (`Pilot-1/PPH-4/baselines/pph3-source-manifest.json`)
Run a non-destructive shell command to compute and save SHA-256 hashes, byte sizes, and exact line counts of all frozen pipeline files:
```bash
sha256sum lib/types.ts lib/terminology.ts lib/gemini-service.ts lib/terminology.test.ts app/api/translate/route.ts
wc -l lib/types.ts lib/terminology.ts lib/gemini-service.ts lib/terminology.test.ts app/api/translate/route.ts
```

### Step 2: Record Model and Pipeline Configuration (`Pilot-1/PPH-4/baselines/pph3-model-config.json`)
Extract and record the exact model constants and windowing parameters from `/lib/gemini-service.ts`:
- `Stage 1 (Understanding)`: `gemini-2.5-flash` (`STAGE1_WINDOW_WORD_LIMIT`, `STAGE1_WINDOW_OVERLAP_PARAGRAPHS`)
- `Stage 2 (Author Voice)`: `gemini-2.5-flash`
- `Stage 3 (Faithful Chunk Translation)`: `gemini-3.1-flash-lite-preview` (`previousChunkTail = 3`)
- `Stage 4 (Literary Editing Pass)`: `gemini-3.1-flash-lite-preview` (`STAGE4_DEFAULT_WINDOW_SIZE = 15`, `run-pilot-1.ts` override `20`, `STAGE4_CONTINUITY_PARAGRAPH_COUNT = 2`)
- `Stage 5 (Verification Pass)`: `gemini-2.5-flash` (`STAGE5_DEFAULT_WINDOW_SIZE = 20`)

### Step 3: Run and Archive the Existing 212-Test Suite (`Pilot-1/PPH-4/baselines/pph3-212-test-log.txt`)
Execute the unmodified `/lib/terminology.test.ts` suite via `node:test`:
```bash
npx tsx --test lib/terminology.test.ts
```
Verify and archive the raw output proving `212/212` tests pass before any PPH-4 code or tests are added.

### Step 4: Establish Set A (`27` tests) and Set B-SPEC (`36` tests) Pre-Implementation Baselines (`Pilot-1/PPH-4/baselines/set-a-b-pre-pph4-baseline.json`)
Before modifying `/lib/terminology.ts` or `/lib/gemini-service.ts`, run a standalone read-only baseline harness (`Pilot-1/PPH-4/baselines/verify-pre-pph4-baselines.ts`) against the **unmodified PPH-3 exports** of `/lib/terminology.ts` and `/lib/gemini-service.ts`:
1. Record the pre-implementation results on all `27` Set A assertions (`T-4.1-01` .. `T-4.2-05`), confirming that the unmodified PPH-3 code fails to catch/repair the 27 defect assertions (`fail-before` evidence).
2. Record the pre-implementation results on all `18` `Set B-SPEC` Positive challenge cases (`B-4.1-P1` .. `B-4.2-P4`), confirming `fail-before` evidence.
3. Record the pre-implementation results on all `18` `Set B-SPEC` Negative counter-factual cases (`B-4.1-N1` .. `B-4.2-N3`), confirming `18/18` pass (`0` false positives on PPH-3).

### Step 5: Translate Sealed Set C on the Frozen PPH-3 Implementation (`Pilot-1/PPH-4/baselines/set-c-pph3-runs/`)
Using whichever anti-leakage execution option the evaluator selects:
- **Option 5A (Immediate Pre-Implementation Blind Run):** If the user provides the 5 Set C manuscripts before PPH-4 coding begins, execute the automated 5-stage translation runner on the frozen PPH-3 codebase in fresh per-story sessions (`story-c01` .. `story-c05`), saving all raw outputs to `Pilot-1/PPH-4/baselines/set-c-pph3-runs/` **without Argon reading or inspecting the Set C manuscripts or outputs during PPH-4 implementation**.
- **Option 5B (Deferred Snapshot Blind Run at Freeze):** If the user holds Set C outside the workspace until PPH-4 code is frozen, archive a clean copy of the frozen PPH-3 `/lib/*` files (`Pilot-1/PPH-4/baselines/pph3-frozen-lib-snapshot/`) now, and at post-implementation evaluation time run Set C on both the `pph3-frozen-lib-snapshot` and the `pph4-frozen` build under identical fresh-session conditions.

### Step 6: Preserve All Original Outputs and Diagnostics
Verify via `sha256sum` that all Pilot 1 (`Pilot-1/corpus/`, `Pilot-1/evaluations/`, `Pilot-1/reports/`), Pilot 1.5 (`Pilot-1/Pilot-1.5-Human-Review/`), and Set C baseline artifacts are stored immutably with full Stage 1–5 intermediate JSON state, chunk boundaries, model names, and timestamps.

---

## 5. Final Readiness Verdict

All four verification gates have been audited and reconciled:

1. **Test Inventory Reconciled:** The single authoritative inventory is locked at **`212` Legacy Baseline tests + `27` Set A Known Regression tests (`239` subtotal) + `36` `Set B-SPEC` Disclosed Challenge tests (`18` Positive + `18` Negative) = `275` total unit tests**, with every test ID (`T-4.1-01`..`T-4.2-05` and `B-4.1-P1`..`B-4.2-N3`) uniquely assigned across milestones `PPH-4.1`, `PPH-4.4`, `PPH-4.5`, `PPH-4.3`, and `PPH-4.2`.
2. **Evaluation Independence Confirmed:** `Set A` (known regressions) and `Set B-SPEC` (disclosed specification challenge examples) are explicitly classified as **seen by Argon**, whereas `Set B-HOLD` (externally supplied hidden challenge fixtures) and `Set C` (externally held sealed literary manuscripts) are classified as **unseen**.
3. **Mathematical Acceptance Thresholds Verified:** Every deterministic and literary acceptance metric ($\text{PR}_{\text{base}}$, $\text{PR}_{\text{Set A}}^{\text{post}}$, $\text{PR}_{\text{B-SPEC}}^{+}$, $\text{PR}_{\text{B-HOLD}}^{+}$, $\text{FPR}_{\text{B-SPEC}}$, $\text{FPR}_{\text{B-HOLD}}$, $\text{DR}_{\text{Set C}}^{\text{target}}$, $\mu_{\text{Set C}}^{\text{post}}$, $\Delta_{\text{Nat}}$, $\Delta_{\text{Voice}}$, $R_{\text{new}}^{\text{Major}}$, $R_{\text{new}}^{\text{Mod}}$) has an exact, well-formed mathematical definition and pass condition.
4. **PPH-3 Baseline Procedure Specified:** The 6-step baseline execution and archival procedure is fully specified, with zero premature claims of baseline completion.

### Verdict: **READY FOR PPH-3 BASELINE**

Stopping here per instructions. No source code, prompts, configurations, glossaries, manuscripts, translations, or benchmark reports were modified, and `PPH-4.1` has not been started.
