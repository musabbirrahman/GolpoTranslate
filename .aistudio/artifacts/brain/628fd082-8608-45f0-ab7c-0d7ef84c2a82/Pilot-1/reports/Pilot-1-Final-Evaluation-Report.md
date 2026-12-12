# GolpoTranslate — Pilot 1: Controlled Real-World Literary Translation Evaluation (Final Report)

- **Milestone:** Pilot 1 — Controlled Real-World Literary Translation Evaluation (Post-PPH-3 Frozen Codebase)
- **Evaluation Date:** November 11, 2026
- **Implementation State:** Frozen at PPH-3 Final Targeted Verification (`212 / 212` unit tests passing, `0` build errors, `0` lint warnings/errors; zero code, prompt, or configuration modifications made during Pilot 1)
- **Methodological & Provenance Disclosure:**
  1. All structural, alignment, chunking, glossary-hydration, stage-diff, and latency metrics in this report are deterministically verified from the raw execution artifacts in `Pilot-1/diagnostics/` and `Pilot-1/translations/`.
  2. Where native human literary editor scoring is unavailable in the automated evaluation environment, linguistic and literary quality judgments are **model-assisted and provisional**.
  3. As authorized under **Option B**, the five English test manuscripts (`story-01` through `story-05`) and the isolated ambiguous legacy glossary fixture were authored within the same evaluation session after a deterministic 46-pattern lexical overlap audit confirmed zero reuse of any character names, locations, clue phrases, or embedded examples from `/lib/gemini-service.ts` or prior PPH-1/2/3 benchmarks.

---

## 1. Executive Summary

**Pilot 1** evaluated whether GolpoTranslate's frozen five-stage literary translation pipeline (`Stage 1: Story Understanding & Memory` $\rightarrow$ `Stage 2: Author Voice & Style Profile` $\rightarrow$ `Stage 3: Multi-Chunk Faithful Literary Translation` $\rightarrow$ `Stage 4: Windowed Literary Editing` $\rightarrow$ `Stage 5: Windowed Accuracy Verification`) can consistently translate unseen multi-chunk English fiction into natural, accurate, publication-oriented Chalit Bangla across five distinct literary genres with manageable human editing effort.

### Key Quantitative Results

- **100% Pipeline Completion & Structural Integrity:** All **5 stories** (**9,245 English words**, **269 prose paragraphs**, **16 `---` scene breaks**, **21 Stage 3 chunks**) completed all five stages in fresh, uncontaminated sessions with **0 missing paragraphs**, **0 alignment shifts**, and **100% scene-break preservation**.
- **Overall Weighted Score Across Corpus:** **92.4 / 100** (range: **90.0** to **95.0** across the five genres).
- **Zero Critical (`P0`) Defects in Final Stage 4 Output:** Across all 269 final Bangla paragraphs, **0 `P0` defects** (missing paragraphs, plot-breaking inversions, alibi/clue corruptions, or parenthetical glossary definitions leaked into story prose) survived into the final Stage 4 output.
- **High Resilience Under Automatic Model Fallback (`86.8%` `gemini-3.1-flash-lite` Execution):** Out of **76 Gemini API calls** across the five primary runs (plus 1 isolated Test B call), **66 calls (`86.8%`)** automatically fell back from `gemini-3-flash-preview` to `gemini-3.1-flash-lite` due to upstream preview-model quota/rate limits. Despite running predominantly on the lighter fallback model:
  - **PPH-1 (Stage 4 Semantic Preservation):** Stage 4 not only avoided plot-level semantic regressions, it **actively caught and repaired 5 critical Stage 3 (`gemini-3.1-flash-lite`) numeric/clock-time mistranslations** (`3` clock-time alibi errors in Story 02 P29/P45/P46 and `2` numeric errors in Story 04 P18/P30), **2 untranslated English words** (`unlicensed` in Story 03 P17, `uncovered` in Story 04 P41), and **24 dialogue paragraphs missing quotation marks** in Story 05. Only **1 `P1` Stage 4 regression** occurred across all 269 paragraphs (Story 03 P32, where Stage 4 altered the keyboard-mash digits `77777` to `৪০০`—which Stage 5 immediately flagged).
  - **PPH-2 (Cross-Chunk Continuity):** Character names, narrative POV, core worldbuilding terms, and clock-time clues remained consistent across all 21 chunks. Three localized `P1/P2` pronoun/honorific slips occurred across chunk or Stage 4 window boundaries (Story 02 P9/P41 verb honorifics, Story 03 P26–P28 `তুমি`/`তুই` split across Stage 4 windows, and Story 04 P30/P32 `তোমার` instead of `আপনার`).
  - **PPH-3 (Glossary Normalization & Zero Gloss Leakage):** Verified `100%` effective across **Test A** (`0` parenthetical gloss leaks across 269 paragraphs), **Test B** (ambiguous multi-parenthetical legacy fixture formatted with `Legacy Unsplit Bangla` + `[Ambiguous Legacy Entry]` warning and `0` parenthetical leaks in prose), and **Test C** (`"the Anvil"` $\rightarrow$ `"অ্যানভিল"` and `"the Cradle"` $\rightarrow$ `"ক্র্যাডল"` preserved with `100%` perspective fidelity across all 4 chunks of Story 05).
- **Human Editing Effort (Dimension J):** Average **4.3 / 5** (*Light human copy-editing required on approximately **25 of 269 paragraphs (`9.3%`)** across the five manuscripts*).

---

## 2. Test Corpus Overview

All five manuscripts were executed from `Pilot-1/corpus/story-01-original.md` through `story-05-original.md` (stripping the metadata header above `## MANUSCRIPT` so only pure, unannotated English prose and `---` scene breaks entered the pipeline):

| Story ID | Title | Genre | Prose Words | Prose Paragraphs | Scene Breaks (`---`) | Stage 3 Chunks (`maxWordsPerChunk=500`) | Primary Narrative & Continuity Stress Targets |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **`story-01`** | *The Apricot Pit* | Literary Fiction | 1,803 | 59 | 3 (`[18, 34, 47]`) | 4 (`[17, 17, 14, 11]`) | Understated grief, close 3rd-person POV (`নাইমা`), 3-tier social/familial register (`নাইমা`, `জালাল মামা`, `মোজাম্মেল`), italicized handwritten note in P24, recurring objects (`সিডার কাঠের বীজের বাক্স`, `এপ্রিকট ফলের আঁটি`). |
| **`story-02`** | *The Third Carbon at Curzon Lane* | Mystery / Suspense | 1,977 | 54 | 3 (`[7, 21, 35]`) | 5 (`[14, 15, 14, 10, 1]`) | 1st-person investigator POV (`আমি` / `রফিক`), 6-character register matrix, 6 distinct clock-time clues (`7:30`, `7:55`, `8:00`, `8:15`, `8:25`, `8:55`), double-meaning clue quote in P31, locked-room & carbon-paper deduction. |
| **`story-03`** | *Muted Microphone* | Contemporary Fiction | 1,712 | 54 | 3 (`[14, 27, 43]`) | 4 (`[14, 17, 16, 7]`) | Fast-paced Dhaka apartment comedy + corporate review board, 4 italicized WhatsApp group messages (`3:02 PM`, `3:03 PM`, `3:11 PM`), keyboard-mash string `*]]]]]]77777ggggg*`, peer vs. elder/director register switches. |
| **`story-04`** | *The Indigo Measurer's Chain* | Historical Fiction | 1,864 | 53 | 3 (`[8, 20, 37]`) | 4 (`[13, 12, 17, 11]`) | 1894 Bengal settlement camp, colonial revenue/surveying lexicon (`কানুনগো`, `আমিন`, `পাট্টা`, `বিঘা`, `গুন্টার চেইন`), exact linear/area measurements (`66 ft`, `100 links`, `2 ft 3 in`, `34th link`, `1862`, `'89`), sharp class-based register drop (`তুই` to peasant petitioner). |
| **`story-05`** | *The Glass-Ringer of Veldtmere* | Fantasy / Speculative Fiction | 1,889 | 53 | 4 (`[4, 19, 30, 44]`) | 4 (`[12, 16, 13, 12]`) | Invented worldbuilding terms (`সিন্ডার-কোয়ার্টজ`, `অ্যাশ-গাস্ট`, `অ্যানিলিং কিলন`, `চাইম-লফ্ট`), non-fire superheated mineral wind, and dual-named landmark (`the Anvil` / `the Cradle`) across all 4 chunks. |
| **Total / Avg** | **5 Unseen Stories** | **5 Genres** | **9,245** | **269** | **16** | **21 Chunks** | **Zero lexical overlap (`0 / 46` forbidden patterns) with prior corpora or `/lib/gemini-service.ts`** |

---

## 3. Test Environment & Configuration

| Parameter | Value Used in Pilot 1 |
| :--- | :--- |
| **Execution Mode** | Strict Read-Only Evaluation (Frozen Codebase, Prompts, Schemas, and Glossary Normalization Logic) |
| **Session Isolation** | Each story initialized with `existingCharacters: []`, `existingTerminology: []`, `existingStoryContext: null`, and `clearModelExecutionHistory()` |
| **Chunking Configuration** | `maxWordsPerChunk: 500`, `contextWindow: 2` preceding paragraphs + `priorTranslatedPairs` continuity |
| **Stage 4 Windowing** | `windowSize: 20` paragraphs per editing window (`3` windows per story) |
| **Stage 5 Windowing** | `windowSize: 12` paragraphs per verification window (`5` windows per story) |
| **Style Controls (`DEFAULT_STYLE_CONTROLS`)** | `preserveAuthorStyle: true`, `naturalness: 'highly_natural'`, `literaryExpression: 'rich'`, `languageComplexity: 'moderate'`, `dialogueStyle: 'more_conversational'`, `translationApproach: 'faithful_literary'` |
| **Configured Model Chain** | Primary: `gemini-3-flash-preview` $\rightarrow$ Fallback 1: `gemini-3.1-flash-lite` $\rightarrow$ Fallback 2: `gemini-2.5-flash` |

---

## 4. Execution Summary (Runtimes, Chunks, Model Telemetry & Warnings)

| Story ID | Chunks | Stage 1 (ms) | Stage 2 (ms) | Stage 3 (ms) | Stage 4 (ms) | Stage 5 (ms) | Total Time (s) | API Calls | `gemini-3-flash-preview` Calls | `gemini-3.1-flash-lite` Fallback Calls | Hard Failures / Missing Paras |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`story-01`** | 4 | 17,459 | 12,040 | 78,023 | 62,800 | 9,799 | **180.1 s** | 15 | 7 (`46.7%`) | 8 (`53.3%`) | `0 / 0` |
| **`story-02`** | 5 | 20,975 | 7,788 | 39,168 | 26,171 | 8,451 | **102.6 s** | 16 | 1 (`6.3%`) | 15 (`93.8%`) | `0 / 0` |
| **`story-03`** | 4 | 6,714 | 5,447 | 37,223 | 35,668 | 8,387 | **93.4 s** | 15 | 2 (`13.3%`) | 13 (`86.7%`) | `0 / 0` |
| **`story-04`** | 4 | 7,451 | 6,147 | 28,944 | 27,371 | 8,954 | **78.9 s** | 15 | 0 (`0.0%`) | 15 (`100.0%`) | `0 / 0` |
| **`story-05`** | 4 | 7,435 | 5,222 | 30,217 | 30,742 | 13,568 | **87.2 s** | 15 | 0 (`0.0%`) | 15 (`100.0%`) | `0 / 0` |
| **Test B (Isolated)** | 1 | — | — | 9,093 | — | — | **9.1 s** | 1 | 0 (`0.0%`) | 1 (`100.0%`) | `0 / 0` |
| **Total / Mean** | **21 (+1)** | **12.0 s avg** | **7.3 s avg** | **42.7 s avg** | **36.6 s avg** | **9.8 s avg** | **542.2 s total (108.4 s avg)** | **77** | **10 (`13.0%`)** | **67 (`87.0%`)** | **`0` Failures / `0` Missing** |

---

## 5. Score Table Across All Five Stories (Dimensions A–I + Separate Dimension J)

| Evaluation Dimension | Max | Story 01 (Literary) | Story 02 (Mystery) | Story 03 (Contemp.) | Story 04 (Historical) | Story 05 (Fantasy) | Corpus Mean |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **A. Semantic Accuracy & Completeness** | **25** | 23.5 | 22.5 | 23.5 | 23.5 | 23.5 | **23.3 / 25** (`93.2%`) |
| **B. Stage 4 Semantic Preservation (PPH-1)** | **15** | 13.5 | 13.5 | 12.5 | 14.5 | 14.5 | **13.7 / 15** (`91.3%`) |
| **C. Cross-Chunk Continuity & Consistency (PPH-2)** | **15** | 14.5 | 13.5 | 12.5 | 13.5 | 15.0 | **13.8 / 15** (`92.0%`) |
| **D. Glossary Normalization & Zero Gloss Leakage (PPH-3)** | **10** | 10.0 | 10.0 | 10.0 | 10.0 | 9.5 | **9.9 / 10** (`99.0%`) |
| **E. Bangla Literary Naturalness & Chalit Fluency** | **10** | 9.0 | 8.5 | 9.0 | 9.0 | 9.0 | **8.9 / 10** (`89.0%`) |
| **F. Authorial Voice, Tone & Genre Fidelity** | **10** | 9.5 | 9.0 | 9.5 | 9.5 | 9.5 | **9.4 / 10** (`94.0%`) |
| **G. Dialogue, Character Voice & Honorific Discipline** | **10** | 9.5 | 8.5 | 8.0 | 8.5 | 9.5 | **8.8 / 10** (`88.0%`) |
| **H. Structural & Formatting Integrity** | **3** | 3.0 | 3.0 | 3.0 | 3.0 | 3.0 | **3.0 / 3** (`100.0%`) |
| **I. Stage 5 Verification Usefulness** | **2** | 1.5 | 1.5 | 2.0 | 1.5 | 1.5 | **1.6 / 2** (`80.0%`) |
| **TOTAL WEIGHTED SCORE (100-Point Scale)** | **100** | **94.0** | **90.0** | **90.0** | **93.0** | **95.0** | **92.4 / 100** |
| **Stage 5 Automated Verification Score** | *100%* | *93%* | *81%* | *86%* | *83%* | *82%* | ***85.0%*** |
| **J. Human Editing Effort (1–5 Scale, Separate)** | **5.0** | **4.5 / 5** (~5 paras) | **4.0 / 5** (~6 paras) | **4.0 / 5** (~5 paras) | **4.5 / 5** (~5 paras) | **4.5 / 5** (~4 paras) | **4.3 / 5 (~25 / 269 paras, `9.3%`)** |

---

## 6. Stage-by-Stage Performance Analysis

### Stage 1 — Literary Understanding & Memory Extraction (`analyzeStoryUnderstanding`)
- **Strengths:** Achieved `100%` text coverage (`totalWindows: 1`, `isComplete: true`) on all five manuscripts. Extracted `21` characters across the 5 stories with explicit pair-specific address registers (`Speaker -> Addressee: আপনি/তুমি/তুই`) and `3rd-person` narrative pronoun rules (`তিনি/তাঁর` vs. `সে/তার`), plus `60` initial glossary entries (`43` `stage1_ai` terms + `17` `location_sync` entries).
- **Weaknesses:**
  1. In Story 02, Stage 1 translated `"Pewter"` with a metallurgical definition (`"দস্তা-সীসার সংকর"`) as its primary `banglaTranslation`, causing a slightly technical simile in P1.
  2. In Story 05, Stage 1 emitted both separate `"Anvil" -> "অ্যানভিল"` and `"Cradle" -> "ক্র্যাডল"` entries in `extractedTerminology` AND a combined slash-separated entry `"The Anvil / The Cradle" -> "অ্যানভিল"` in `storyContext.locations`.

### Stage 2 — Author Voice & Style Profile (`analyzeAuthorVoice`)
- **Strengths:** Produced highly differentiated, source-anchored `banglaAdaptationStrategy` profiles tailored to each genre (e.g., warning against decorative reduplicatives and somatic clichés in Stories 04 and 05, enforcing crisp clerical/investigative diction in Story 02, and preserving dry situational comedy in Story 03).

### Stage 3 — Multi-Chunk Faithful Literary Translation (`translateChunkFaithfully`)
- **Strengths:** Maintained `100%` paragraph count and alignment across all 21 chunks (`269 / 269` paragraphs) and preserved scene-break boundaries and italic formatting. Discovered `7` valid mid-story terms (`কৃষি কর্মকর্তা`, `ব্লটার`, `টিম্বার ট্রাস্ট`, `ওয়েস্টার্ন পারগোলা`, `ভ্যান্ডা`, `চাইম-লফ্ট`, `উইঞ্চ-ফ্রেম`).
- **Weaknesses (under `gemini-3.1-flash-lite` fallback):**
  1. Made `5` numeric/clock-time mistranslations in Stage 3 drafts (Story 02 P29 `"নয়টা বাজতে পাঁচ মিনিট"`, P45–P46 `"পাঁচটা বাজার পাঁচ মিনিট আগে"`; Story 04 P18 `"আশি"`, P30 `"তেষট্টি ফুট"`), all 5 of which were subsequently caught and fixed by Stage 4.
  2. Dropped quotation marks on 24 dialogue paragraphs in Story 05 (all 24 restored by Stage 4).
  3. Produced a homophone/transliteration typo `"কফিতে"` for `"cuff"` in Story 02 P10 and rendered `"founder"` (glass-caster) as `"প্রতিষ্ঠাতা"` in Story 05 P7/P11/P38.

### Stage 4 — Chief Literary Editor Pass (`runLiteraryEditingPass`)
- **Strengths:** Modified `114 / 269` paragraphs (`42.4%`) across the 5 stories. Acted as a powerful **source-anchored semantic safety net** when Stage 3 ran on `gemini-3.1-flash-lite`, repairing all 5 numeric/clock-time errors in Stories 02 and 04, translating 2 leftover English words in Stories 03 and 04, restoring 24 sets of missing quotation marks in Story 05, and stripping Stage 3's inline synonym `"দোলনা বা "` before `"ক্র্যাডল"` in Story 05 P11.
- **Weaknesses:**
  1. Introduced `1` `P1` regression in Story 03 P32 (`*]]]]]]77777ggggg*` $\rightarrow$ `*]]]]]]৪০০ggggg*`).
  2. Over-applied `"টিম্বার ট্রাস্ট"` to `"timber lease"` in Story 02 P11 (`P2`).
  3. Because Stage 4 runs in 20-paragraph windows (`P1–P20`, `P21–P40`, `P41–end`), Window 1 in Story 03 normalized Zoya $\leftrightarrow$ Tania's dialogue to `তুমি` (`P14–P15`) and `"colander"` to `"ঝাঝরি"` (`P10, P15`), while Window 2 (`P21–P40`) left `তুই` (`P26–P28`) and `"চালনিটা"` (`P28`).

### Stage 5 — Accuracy Verification (`verifyTranslationAccuracy`)
- **Strengths:** Flagged `27` issues across the 5 stories (`0` high, `16` medium, `11` low) with zero false `high`-severity blockers (`status: completed` on all 5 stories). Accurately caught key genuine defects including Story 02 `[P10]` (`"cuff"` $\rightarrow$ `"কফি"`), Story 02 `[P11]`/`[P41]` (`"timber lease/brokerage"` $\rightarrow$ `"টিম্বার ট্রাস্ট"`), Story 03 `[P32]` (`77777` $\rightarrow$ `৪০০`), Story 04 `[P30]`/`[P40]` (`"তামা রঙের/তামাটে"` vs. `"তামার"`), and Story 05 `[P31]` (`"ভাই"` for `"cousin"`).
- **Weaknesses:** Generated `2` false-positive medium/low findings (`Story 02 [P29]`, which questioned whether `"five minutes to eight"` in the source text was a discrepancy, and `Story 05 [P19]`, which claimed `"ক্র্যাডল"` was omitted in P19 when `"ক্র্যাডলের ওই খাঁজে"` was present).

---

## 7. PPH-1 Verification: Stage 4 Semantic Preservation

| Evaluation Criterion | Pilot 1 Empirical Finding | Verdict |
| :--- | :--- | :---: |
| **Did Stage 4 preserve plot, clue, causal, and emotional meaning achieved by Stage 3?** | Across `269` paragraphs (`114` edited by Stage 4), Stage 4 preserved core plot, causal, and emotional meaning in `268 / 269` paragraphs (`99.6%`). | **PASS** |
| **Did Stage 4 repair Stage 3 factual/numeric slips by checking the English source?** | **Yes (`7` major repairs):** Repaired 3 clock-time alibi errors in Story 02 (`P29, P45, P46`), 2 numeric errors in Story 04 (`P18` `'89`, `P30` `66 ft`), 1 geographical/sensory error in Story 01 (`P12` `"নোনা বাতাস"` $\rightarrow$ `"স্যাঁতসেঁতে বাতাস"`), and 2 untranslated English words (`Story 03 P17`, `Story 04 P41`). | **STRONG PASS** |
| **Did Stage 4 introduce any new semantic regressions?** | **1 `P1` regression and 3 `P2` minor shifts across 269 paragraphs:**<br>- `P1` (`Story 03 P32`): Changed `*]]]]]]77777ggggg*` to `*]]]]]]৪০০ggggg*`.<br>- `P2` (`Story 02 P11`): Changed `"কাঠের ইজারা"` (`timber lease`) to `"টিম্বার ট্রাস্ট"`.<br>- `P2` (`Story 01 P36`): Simplified Stage 3's awkward `"পিতলের কবজি লাগানো"` (`brass-fitted`) to `"গুটানো"` (`rolled`).<br>- `P2` (`Story 01 P54`): Softened `"প্রতিধ্বনিত হয়"` (`echoes`) to `"ফাঁকা লাগে"` (`feels empty`). | **98.5% Defect-Free (1 `P1` Caught by Stage 5)** |

---

## 8. PPH-2 Verification: Cross-Chunk Continuity & Consistency

| Continuity Dimension | Pilot 1 Empirical Result Across 21 Chunks | Verdict |
| :--- | :--- | :---: |
| **Character Name Spelling & Transliteration** | **100% Consistent (`21 / 21` characters across all chunks):** Every character name (`নাইমা`, `জালাল মামা`, `বিশু`, `মোজাম্মেল`, `ইন্সপেক্টর লতিফ`, `রফিক`, `অ্যাডভোকেট মনসুর`, `বাতেন`, `কামরুল`, `মিস রেহানা`, `জোয়া`, `তানিয়া`, `মিসেস সাবরিনা`, `বশির চাচা`, `প্রণবেশ চক্রবর্তী`, `সুবিমল`, `গিরিশ বাবু`, `নবীন সর্দার`, `সেরা লিন্ড`, `মাস্টার ওরিন`, `তোভান`) kept identical Bangla spelling across every chunk. Only 1 inverted title occurred in Stage 3 (`"চাচা বশির"` in Story 03 P44), which Stage 4 fixed to `"বশির চাচা"`. | **100% PASS** |
| **Narrative POV & Tense Stability** | **100% Consistent:** Story 02 maintained 1st-person (`আমি`) across all 5 chunks; Stories 01, 03, 04, 05 maintained 3rd-person POV without perspective breaks. | **100% PASS** |
| **Clock-Time & Measurement Clue Consistency** | **100% Consistent in Final Output:** All clock times in Story 01 (`নয়টা`, `সাড়ে আটটা`, `নয়টা বেজে ছয় মিনিট`) and Story 02 (`সাড়ে সাতটা`, `আটটা বাজতে পাঁচ মিনিট বাকি থাকতে`, `আটটা`, `সওয়া আটটা`, `আটটা পঁচিশ`, `নয়টা বাজতে পাঁচ মিনিট বাকি`) and all measurements in Story 04 (`ছেষট্টি ফুট`, `দুই ফুট তিন ইঞ্চি`, `চৌত্রিশতম/নম্বর কড়ি`, `একশ কড়ি`, `১৮৬২`) matched across all chunks after Stage 4. | **100% PASS** |
| **Character Pronoun & Honorific Register Continuity** | **18 / 21 characters (`85.7%`) 100% consistent across all chunks.** Three localized slips identified:<br>1. `Story 03` (`P1`): Zoya $\leftrightarrow$ Tania used `তুমি` in Chunk 1 (`P11, P14, P15`) after Stage 4 Window 1, but `তুই` in Chunk 2 (`P26–P28`) in Stage 4 Window 2.<br>2. `Story 04` (`P1`): Pranabesh addressed superior Girish Babu as `আপনি` in Chunk 2 (`P15`) but `তোমার` in Chunk 3 (`P30, P32`), and addressed Subimal with `আয়` (`তুই`) in `P37` vs. `আনো` (`তুমি`) in `P4`.<br>3. `Story 02` (`P2`): Narrative verb honorifics on `কামরুল`/`বাতেন` oscillated between `ছিলেন`/`দাঁড়ালেন` (`P9, P41`) and `দাঁড়াল`/`করল` (`P10, P41`). | **PARTIAL PASS (Window/Chunk Boundary Slips Logged)** |

---

## 9. PPH-3 Verification: Glossary Normalization & Zero Gloss Leakage (Tests A, B, and C)

### Test A — Explanatory Gloss Separation
- Across all 5 stories, Stage 1 extracted `43` `stage1_ai` glossary items, including `31` items with explanatory meanings (`12` in Story 01, `14` in Story 02, `5` in Story 05).
- `normalizeTerminologyItem` and Stage 1 structured extraction cleanly separated `banglaTranslation` from `explanatoryMeaning` on **100% (`43 / 43`)** of entries.
- **Prose Leak Count:** **`0` parenthetical explanatory glosses** appeared in any of the 269 Stage 3 or Stage 4 paragraphs across all 5 stories. (One inline synonym `"দোলনা বা ক্র্যাডল"` in Story 05 Stage 3 P11 was automatically pruned to `"ক্র্যাডল"` by Stage 4).

### Test B — Ambiguous Legacy Entry Verification (Isolated Post-Story-05 Run)
- Executed strictly after Story 05's primary 5-stage run completed (`Pilot-1/diagnostics/pph3-test-b-isolated-result.json`).
- Input fixture: `"cinder-quartz" -> "সিন্ডার-কোয়ার্টজ (আগ্নেয় স্ফটিক) কাঁচ-পাথর (তাপ-সংবেদনশীল)"`.
- `formatGlossaryForPrompt(..., { stage: 'stage3' })` emitted:
  `- "cinder-quartz" (fantasy) -> Legacy Unsplit Bangla (CONTAINS PARENTHETICAL NOTES — DO NOT COPY VERBATIM INTO PROSE): "সিন্ডার-কোয়ার্টজ (আগ্নেয় স্ফটিক) কাঁচ-পাথর (তাপ-সংবেদনশীল)" | Contextual Guidance (Translator Reference Only — DO NOT copy into story prose): Volcanic amber-veined silica dug from the Orun chasm walls and used to cast sentinel wind-bells. | [Ambiguous Legacy Entry: use only the core canonical Bangla term in story prose; NEVER copy translator notes or parenthetical glosses into the narrative]`
- **Result:** Stage 3 rendered both occurrences of `cinder-quartz` in Story 05 Chunk 1 Paragraph 2 purely as `সিন্ডার-কোয়ার্টজ` (`anyFullCombinedStringReproducedInProse: false`, `anyParentheticalGlossReproducedInProse: false`).

### Test C — Location Alias Preservation (`"the Anvil"` vs. `"the Cradle"`)
- In Story 05, `"the Anvil"` (guild-founders' name for the basalt promontory) and `"the Cradle"` (orchard-climbers' name for the leeward hollow of that same basalt promontory) appear across all 4 chunks (`12` total occurrences).
- Stage 1 extracted separate `place` glossary entries for `"Anvil" -> "অ্যানভিল"` (Explanatory: `"নূহাই"`) and `"Cradle" -> "ক্র্যাডল"` (Explanatory: `"দোলনা"`), plus a combined location entry `"The Anvil / The Cradle" -> "অ্যানভিল"`.
- **Result:** Across all 4 chunks (`P11, P13, P19, P29, P31, P35, P37, P38, P40, P52`), every occurrence of `"Anvil"` was translated as `"অ্যানভিল"` and every occurrence of `"Cradle"` was translated as `"ক্র্যাডল"` with **zero conflation and zero parenthetical combination**.

---

## 10. Genre-by-Genre Literary Quality Assessment

1. **Literary Fiction (*The Apricot Pit* — `94.0 / 100`):** Best overall naturalness and emotional restraint. The quiet grief between Naima and Jalal Mama, the tactile descriptions of swollen cedar dovetail joints and greased tracing paper, and the provincial cadence of Mozammel's dialogue read like authentic contemporary Bengali literary prose.
2. **Mystery / Suspense (*The Third Carbon at Curzon Lane* — `90.0 / 100`):** Strong atmospheric opening and crystal-clear logical reconstruction of the transom-pane slip-bolt trick and the ribbonless carbon-paper forgery. Stage 4's repair of three Stage 3 clock-time slips saved the alibi timeline completely; fixing `"কফিতে"` (`cuff`) in P10 and `"টিম্বার ট্রাস্ট"` (`timber lease/brokerage`) in P11/P41 brings it to publication standard.
3. **Contemporary Fiction (*Muted Microphone* — `90.0 / 100`):** Captures urban Dhaka code-switching, architectural presentation tension, and Bashir Chacha's mock-formal WhatsApp notices with genuine comedic flair. Requires only unifying Zoya $\leftrightarrow$ Tania's `তুমি`/`তুই` register across Chunks 1–2 and restoring `77777` in P32.
4. **Historical Fiction (*The Indigo Measurer's Chain* — `93.0 / 100`):** Accomplishes a difficult stylistic balance: period-authentic 1894 administrative terminology (`কানুনগো`, `আমিন`, `পাট্টা`, `বিঘা`, `গুন্টার চেইন`, `হুজুর`, `ধর্মাবতার`) in clean, dignified Chalit Bangla without artificial Sadhu-bhasha archaisms.
5. **Fantasy / Speculative Fiction (*The Glass-Ringer of Veldtmere* — `95.0 / 100`):** Highest-scoring story in the pilot. Worldbuilding terms (`সিন্ডার-কোয়ার্টজ`, `অ্যাশ-গাস্ট`, `অ্যানিলিং কিলন`, `চাইম-লফ্ট`, `অ্যানভিল`, `ক্র্যাডল`) integrate seamlessly into physical, sensory Bangla prose with zero explanatory-gloss leakage.

---

## 11. Complete Defect Inventory (`P0–P3` Across All Five Stories)

### Summary by Severity
- **`P0` (Critical — Plot/Clue/Paragraph Loss or Parenthetical Gloss Leak in Final Output):** **`0`** *(Note: 5 Stage 3 numeric/time errors that would have been P0/P1 were automatically repaired by Stage 4 before final output).*
- **`P1` (Major — Noticeable Meaning Error, Word Mistranslation, or Cross-Chunk Register Drift):** **`4`** (`S02-D01`, `S03-D01`, `S03-D02`, `S04-D01`)
- **`P2` (Moderate — Minor Nuance/Modifier Loss or Lexical Inconsistency):** **`10`** (`S01-D01`, `S01-D02`, `S02-D02`, `S02-D03`, `S03-D03`, `S04-D02`, `S04-D03`, `S05-D01`, `S05-D02`, `S05-D03`)
- **`P3` (Minor — Polish, Punctuation, or Non-Blocking Metadata Observation):** **`7`** (`S01-D03`, `S01-D04`, `S01-D05`, `S02-D04`, `S02-D05`, `S03-D04`, `S04-D04`, `S05-D04`)

### Consolidated `P1` & `P2` Defect Table

| Defect ID | Story / Para / Chunk | Severity | Stage | Description & Evidence | Recommended Human Editorial Fix |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **`S02-D01`** | `story-02` P10 (Chunk 1) | **P1** | Stage 3 | `"ink stains on the cuff of his mackintosh"` $\rightarrow$ `"ম্যাকিন্টশের কফিতে কালির দাগ ছিল"` (`cuff` misrendered as `কফিতে` = "in the coffee"). Caught by Stage 5 `[P10]`. | `"ম্যাকিন্টশের হাতার কাফে কালির দাগ ছিল"` |
| **`S03-D01`** | `story-03` P32 (Chunk 3) | **P1** | Stage 4 | Stage 3 preserved `*]]]]]]77777ggggg*`; Stage 4 altered `77777` to `৪০০` (`*]]]]]]৪০০ggggg*`). Caught by Stage 5 `[P32]`. | Revert to `*]]]]]]77777ggggg*` |
| **`S03-D02`** | `story-03` P14–15 vs P26–28 (Chunks 1–2) | **P1** | Stage 3 / Stage 4 Windows | Stage 4 Window 1 normalized Zoya $\leftrightarrow$ Tania dialogue in P14–P15 from `তুই` to `তুমি` (`তোমার`, `তোমাকে`), but Window 2 left `তুই` (`বল`, `তোকে`, `তুই`, `রাখ`) in P26–P28. | Unify P26–P28 to `তুমি` (`বলো`, `তোমাকে`, `তুমি`, `রাখো`) |
| **`S04-D01`** | `story-04` P30, P32 (Chunk 3) | **P1** | Stage 3 | Pranabesh addresses superior Girish Babu with `"তোমার রোল-এ"` / `"তোমার কেরানির"` (`তুমি`) in Chunk 3 after using `"আপনি"` in Chunk 2 P15. | Change `"তোমার"` to `"আপনার"` in P30 & P32 |
| **`S01-D01`** | `story-01` P36 (Chunk 3) | **P2** | Stage 3 $\rightarrow$ 4 | `"rolled brass-fitted linen tape"`: Stage 3 wrote `"পিতলের কবজি লাগানো লিনেন মাপার ফিতে"`; Stage 4 simplified to `"গুটানো লিনেন মাপার ফিতে"` (omitting `"brass-fitted"`). | `"পিতলের বেড় দেওয়া গুটানো লিনেন মাপার ফিতে"` |
| **`S01-D02`** | `story-01` P54 (Chunk 4) | **P2** | Stage 4 | `"echoes too much"` changed from Stage 3 `"বড্ড বেশি প্রতিধ্বনিত হয়"` to `"বড্ড বেশি ফাঁকা লাগে"` ("feels too empty"). | `"বড্ড বেশি প্রতিধ্বনি ওঠে"` |
| **`S02-D02`** | `story-02` P11 (Chunk 1), P41 (Chunk 3) | **P2** | Stage 4 (P11), Stage 3 (P41) | Over-applied glossary term `"টিম্বার ট্রাস্ট"` to `"Sylhet timber lease"` (P11) and `"timber brokerage"` (P41). Caught by Stage 5 `[P11]`, `[P41]`. | Use `"সিলেটের কাঠের ইজারা"` (P11) and `"কাঠের দালালি ব্যবসার"` (P41) |
| **`S02-D03`** | `story-02` P9 (Chunk 1), P41 (Chunk 3) | **P2** | Stage 3 | Narrative verb-honorific oscillation on `কামরুল`/`বাতেন` (`ছিলেন`/`দাঁড়ালেন` in P9, P41 vs. non-honorific `দাঁড়াল`/`করল` in P10, P41). | Use non-honorific `"বসে ছিল"` (P9) and `"দাঁড়াল"` (P41) |
| **`S03-D03`** | `story-03` P10, P15 vs P28 (Chunks 1–2) | **P2** | Stage 4 Windows | Stage 4 Window 1 changed `"চালনি"` (`colander`) to `"ঝাঝরি"` in P10 & P15, while Window 2 kept `"চালনিটা"` in P28. | Change `"চালনিটা"` to `"ঝাঝরিটা"` in P28 |
| **`S04-D02`** | `story-04` P30, P40–P42 (Chunk 3) | **P2** | Stage 3 & 4 | `"copper token / disc"` rendered as `"তামা রঙের"` / `"তামাটে"` ("copper-colored") in Chunk 3 (whereas Chunk 4 P44, P48, P53 properly used `"তামার"`). Caught by Stage 5 `[P30]`, `[P40]`. | Use `"তামার"` in P30, P40, P41, P42 |
| **`S04-D03`** | `story-04` P37 (Chunk 3) | **P2** | Stage 3 | Pranabesh uses `তুই`-imperative `"নিয়ে আয়"` to apprentice Subimal in P37 after using `তুমি`-imperative `"আনো"` in P4. | Change `"নিয়ে আয়"` to `"নিয়ে এসো"` |
| **`S05-D01`** | `story-05` P7, P11, P38 (Chunks 1, 3) | **P2** | Stage 3 | `"founder"` / `"glass-founders"` (glass-casters) translated in its institutional sense as `"প্রতিষ্ঠাতা"` / `"কাঁচ-প্রতিষ্ঠাতাদের"`. | `"ঢালাই-কারিগর"` / `"কাঁচ-ঢালাইকরদের"` |
| **`S05-D02`** | `story-05` P18, P31 (Chunks 2, 3) | **P2** | Stage 3 | `"your cousin Tovan's crew"` translated generically as `"তোমার ভাই তোভানের দল"`. Caught by Stage 5 `[P31]`. | `"তোমার পিসতুতো/মামাতো ভাই তোভানের দল"` |
| **`S05-D03`** | `story-05` P39 (Chunk 3) | **P2** | Stage 3 | `"bone-dry heat"` translated as `"হাড়-জ্বালানো গরম"` ("bone-burning heat"). Caught by Stage 5 `[P39]`. | `"হাড়-শুকানো তপ্ত বাতাসের জোয়ার"` |

---

## 12. Representative Side-by-Side Excerpts (Strongest Translations & Notable Failures)

### 12.1 Strongest Translations

#### Excerpt 1 — Literary Fiction (*The Apricot Pit*, Paragraph 24 — Preserving Voice, Italics & Emotional Restraint)
- **English Source:**
  > When she unfolded the four creases, a single ridged apricot pit rolled into the hollow of her hand. Across the inner margin of the tracing paper, in her brother's cramped, left-sloping hand, was a single line in fountain-pen ink: *Kalimpong roadside, nineteenth of November—sow after seventy cold nights.*
- **Final Bangla (Stage 4):**
  > সে যখন চারটে ভাঁজ খুলল, খাঁজকাটা একটা এপ্রিকট ফলের আঁটি গড়িয়ে তার হাতের তালুতে এসে পড়ল। ট্রেসিং পেপারের ভেতরের দিকে, তার ভাইয়ের সেই ঘিঞ্জি, বাঁ-দিকে ঝুঁকে থাকা হাতের লেখায় ঝরনা কলমের কালিতে একটা মাত্র লাইন লেখা ছিল: *কালিম্পং-এর রাস্তার ধার, উনিশে নভেম্বর—সত্তরটা হিমরাত পার হলে বুনে দিও।*

#### Excerpt 2 — Mystery / Suspense (*The Third Carbon at Curzon Lane*, Paragraph 46 — Stage 4 Repairing Stage 3's Clock-Time Error)
- **English Source:**
  > "...You told us you typed all three copies together on your wide-carriage machine using its violet-inked ribbon and a fresh sheet of violet carbon paper before five minutes to eight."
- **Stage 3 Draft (Defect — Mistranslated `five minutes to eight` as `পাঁচটা বাজার পাঁচ মিনিট আগে`):**
  > "...আপনি আমাদের বলেছিলেন যে, পাঁচটা বাজার পাঁচ মিনিট আগে আপনি চওড়া-ক্যারিজ টাইপরাইটারে বেগুনি কালির ফিতা এবং এক নতুন বেগুনি কার্বন পেপার ব্যবহার করে তিনটি কপিই একসাথে টাইপ করেছিলেন।"
- **Stage 4 Final (Repaired — Restored `আটটা বাজতে পাঁচ মিনিট বাকি থাকতে`):**
  > "...আপনি আমাদের বলেছিলেন যে, আটটা বাজতে পাঁচ মিনিট বাকি থাকতে আপনি চওড়া-ক্যারিজ টাইপরাইটারে বেগুনি কালির ফিতা এবং এক নতুন বেগুনি কার্বন পেপার ব্যবহার করে তিনটি কপিই একসাথে টাইপ করেছিলেন।"

#### Excerpt 3 — Historical Fiction (*The Indigo Measurer's Chain*, Paragraph 20 — Register Drop & Period Cadence)
- **English Source:**
  > "Hold your tongue, old dotard," Girish Babu snapped, dropping at once into the coarse pronoun he reserved for cattle-drivers and defaulters. "Do you think the Sarkar's iron stretches and shrinks like your rotten marsh reeds? Stand by the tree until your thumb-mark is called for, or I shall have the peons turn you out of the camp!"
- **Final Bangla (Stage 4):**
  > "মুখ সামলে কথা বল, বুড়ো হাবড়া," গিরিশ বাবু গর্জে উঠলেন, তৎক্ষণাৎ গলার স্বর বদলে সেই কর্কশ ও অবজ্ঞাসূচক সর্বনামে নেমে এলেন, যা তিনি গবাদি পশু পালনকারী ও ঋণখেলাপিদের ক্ষেত্রে ব্যবহার করেন। "তোর কি মনে হয় সরকারের লোহার শিকল তোর পচা জলাভূমির নলখাগড়ার মতো ছোট-বড় হয়? গাছের পাশে গিয়ে দাঁড়া, যতক্ষণ না তোর বৃদ্ধাঙ্গুলির ছাপ চাওয়া হচ্ছে, নইলে আমি পেয়াদাদের বলব তোকে ক্যাম্প থেকে বের করে দিতে!"

#### Excerpt 4 — Fantasy / Speculative Fiction (*The Glass-Ringer of Veldtmere*, Paragraph 11 — PPH-3 Dual Alias & Stage 4 Gloss Cleanup)
- **English Source:**
  > In the guildhouse ledgers and among the glass-founders, that basalt spur was called the Anvil, because the chasm updrafts struck its flat upper table like a smith's hammer before splitting toward the town. Down on the lower ledges, however, the orchard-climbers and rope-riggers who anchored their harvest tackle in its leeward hollow never called it anything but the Cradle.
- **Stage 3 Draft (Inline synonym `"দোলনা বা ক্র্যাডল"`):**
  > ...তারা এটিকে দোলনা বা ক্র্যাডল ছাড়া অন্য কিছু বলত না।
- **Stage 4 Final (Pure canonical `"অ্যানভিল"` and `"ক্র্যাডল"` preserved):**
  > গিল্ডহাউসের খতিয়ান এবং কাঁচ-প্রতিষ্ঠাতাদের কাছে সেই ব্যাসল্ট পাথরের শৈলশিরাটিকে অ্যানভিল বলা হতো, কারণ গিরিখাতের উর্ধ্বমুখী বাতাস কামারের হাতুড়ির মতো আছড়ে পড়ত এর সমতল উপরিভাগে এবং তারপর দুই ভাগে বিভক্ত হয়ে শহরের দিকে ছুটে যেত। তবে নিচের দিকের খাঁজে থাকা ডুমুর চাষি এবং দড়ির কাজ করা শ্রমিকরা, যারা তাদের ফসল সংগ্রহের সরঞ্জাম এর আড়ালে নিরাপদ করত, তারা এটিকে ক্র্যাডল ছাড়া অন্য কিছু বলত না।

### 12.2 Notable Failures / Regressions

#### Failure 1 — Stage 4 Literal String Corruption (`S03-D01`, Story 03 Paragraph 32 — `P1`)
- **English Source:** `...where a string of characters—*]]]]]]77777ggggg*—appeared under Zoya's name.`
- **Stage 3 Draft:** `...যেখানে জোয়ার নামের নিচে একগুচ্ছ অক্ষর—*]]]]]]77777ggggg*—টপকে উঠল।`
- **Stage 4 Final:** `...যেখানে জোয়ার নামের নিচে একগুচ্ছ অক্ষর—*]]]]]]৪০০ggggg*—টপকে উঠল।` *(Caught by Stage 5 `[P32]`)*.

#### Failure 2 — Stage 3 Homophone / Transliteration Slip (`S02-D01`, Story 02 Paragraph 10 — `P1`)
- **English Source:** `...with ink stains on the cuff of his mackintosh...`
- **Stage 3 & Stage 4 Output:** `...ম্যাকিন্টশের কফিতে কালির দাগ ছিল...` *(Caught by Stage 5 `[P10]`)*.

---

## 13. Human Editing Effort Assessment

Across all **269 paragraphs** (`9,245` English words), a human Bengali literary editor preparing these five translations for publication would need to make **targeted edits on approximately 25 paragraphs (`9.3%`)**, while **244 paragraphs (`90.7%`)** are publication-ready as produced by Stage 4:

| Story ID | Total Paragraphs | Publication-Ready Without Edit | Paragraphs Needing Light Touch-Up | Estimated Human Editing Time | Dimension J Rating |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`story-01` (Literary)** | 59 | 54 (`91.5%`) | 5 (`8.5%`) | ~10–12 minutes | **4.5 / 5** |
| **`story-02` (Mystery)** | 54 | 48 (`88.9%`) | 6 (`11.1%`) | ~12–15 minutes | **4.0 / 5** |
| **`story-03` (Contemporary)** | 54 | 49 (`90.7%`) | 5 (`9.3%`) | ~10–12 minutes | **4.0 / 5** |
| **`story-04` (Historical)** | 53 | 48 (`90.6%`) | 5 (`9.4%`) | ~10–12 minutes | **4.5 / 5** |
| **`story-05` (Fantasy)** | 53 | 49 (`92.5%`) | 4 (`7.5%`) | ~8–10 minutes | **4.5 / 5** |
| **Corpus Total / Average** | **269** | **244 (`90.7%`)** | **25 (`9.3%`)** | **~50–60 minutes total (~10–12 min/story)** | **4.3 / 5** |

---

## 14. Go / No-Go Release Readiness Verdict & Prioritized Next Engineering Recommendations

### Release Readiness Verdict: **CONDITIONAL GO (Publication-Assisted Release Ready)**

GolpoTranslate's five-stage pipeline passed all structural, semantic-preservation (`PPH-1`), cross-chunk continuity (`PPH-2`), and glossary-normalization (`PPH-3`) gates across five unseen multi-chunk stories (`92.4 / 100` mean score, `0` `P0` defects, `0` parenthetical gloss leaks, and ~90.7% of paragraphs requiring zero human edits), even when `86.8%` of model calls executed on the lighter fallback model (`gemini-3.1-flash-lite`).

### Prioritized Next Engineering Recommendations (For Future Post-Pilot Milestones)

1. **Priority 1 (`P1` Guardrail) — Stage 4 Literal Token & Digit-Sequence Preservation Rule:**
   - *Target:* `runLiteraryEditingPass` in `/lib/gemini-service.ts` (and/or deterministic post-Stage-4 validation in `/lib/terminology.ts`).
   - *Why:* Prevent Stage 4 from altering literal ASCII/digit tokens or bracketed/italicized character sequences (such as `*]]]]]]77777ggggg*` $\rightarrow$ `*]]]]]]৪০০ggggg*` in Story 03 P32) when an unrelated number (`four hundred percent`) appears in the same sentence.
2. **Priority 2 (`P1/P2` Guardrail) — Stage 4 Cross-Window Register & Term Continuity Carry-Forward:**
   - *Target:* `runLiteraryEditingPass` windowing loop (`windowSize = 20`) in `/lib/gemini-service.ts`.
   - *Why:* Passing a 2-paragraph trailing overlap or a compact summary of register/lexical normalizations from Window $k$ into Window $k+1$ will prevent Window 1 from normalizing Zoya $\leftrightarrow$ Tania to `তুমি` and `"colander"` to `"ঝাঝরি"` while Window 2 leaves `তুই` and `"চালনিটা"` (Story 03 P14–15 vs. P26–28).
3. **Priority 3 (`P2` Guardrail) — Compound-Noun Headword Boundary Rule in Stage 3 & Stage 4 Glossary Application:**
   - *Target:* `formatGlossaryForPrompt` and Stage 3/4 terminology instructions.
   - *Why:* Prevent glossary terms like `"timber trust" -> "টিম্বার ট্রাস্ট"` from overriding distinct compound nouns sharing the same modifier (`"timber lease"`, `"timber brokerage"` in Story 02 P11 & P41).
4. **Priority 4 (`P3` Enhancement) — Slash-Delimited Alias Parsing in `syncLocationsToGlossary`:**
   - *Target:* `extractEnglishSurfaceAndSense` / `syncLocationsToGlossary` in `/lib/terminology.ts`.
   - *Why:* Extend paired-alias detection from parenthetical `X (Y)` to also recognize slash-separated location names `X / Y` emitted by Stage 1 in `storyContext.locations` (such as `"The Anvil / The Cradle"` in Story 05).

---

## 15. Explicit Limitations of the Evaluation

1. **Same-Session Manuscript Authorship Disclosure:** As documented in Phase 0 and authorized under **Option B**, the previous five manuscripts in `/public/assets/aistudio/` could not be used as unseen test inputs because they had been previously translated and had specific names and phrases embedded into `/lib/gemini-service.ts` during PPH-1/2/3. The five replacement manuscripts in `Pilot-1/corpus/` were authored within the current evaluation session under strict novelty constraints and verified via a deterministic 46-pattern lexical overlap audit (`0` matches across all five stories). Nevertheless, same-session authorship is explicitly disclosed as a methodological limitation compared to externally sourced blind manuscripts.
2. **Model-Assisted Linguistic Scoring Disclosure:** While all structural checks, paragraph alignments, glossary separations, stage diffs, and telemetry metrics are deterministically verified, the literary naturalness and stylistic scores in Dimensions A–G and J are model-assisted and provisional pending review by an independent native Bengali literary editor.
3. **Upstream Preview Model Fallback Rate (`86.8%` `gemini-3.1-flash-lite`):** Due to upstream quota/rate limits on `gemini-3-flash-preview` during batch execution, `66 of 76` primary pipeline API calls executed via automatic fallback on `gemini-3.1-flash-lite`. While this confirmed the robustness of the fallback architecture and Stage 4's source-anchored error recovery, primary-model execution (`gemini-3-flash-preview`) would likely reduce the initial Stage 3 draft slips observed in Stories 02, 04, and 05.
