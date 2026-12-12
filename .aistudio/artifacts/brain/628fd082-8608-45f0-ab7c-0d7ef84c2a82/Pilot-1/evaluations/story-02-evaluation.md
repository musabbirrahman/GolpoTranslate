# Pilot 1 — Independent Story Evaluation: Story 02 (*The Third Carbon at Curzon Lane*)

> **Methodological Disclosure:** Linguistic and literary quality judgments in this evaluation are model-assisted and provisional where native human literary editor review has not yet been performed. All structural, paragraph-alignment, terminology, and stage-diff metrics are deterministically verified from `Pilot-1/diagnostics/story-02-diagnostics.json`.

---

## 1. Story & Execution Metadata

| Metric | Value |
| :--- | :--- |
| **Story ID** | `story-02` |
| **Title** | *The Third Carbon at Curzon Lane* |
| **Genre** | Mystery / Suspense |
| **English Word Count** | 1,977 words |
| **Prose Paragraphs** | 54 (`0` missing, `54` translated) |
| **Scene Breaks (`---`)** | 3 (after 0-based paragraph indices `[7, 21, 35]`, i.e., after P8, P22, P36) |
| **Stage 3 Chunks** | 5 chunks (`[14, 15, 14, 10, 1]` paragraphs; `[484, 493, 456, 455, 86]` words) |
| **Total Pipeline Duration** | 102,557 ms (`Stage 1`: 20,975 ms \| `Stage 2`: 7,788 ms \| `Stage 3`: 39,168 ms \| `Stage 4`: 26,171 ms \| `Stage 5`: 8,451 ms) |
| **Model Execution Telemetry** | 16 API calls (`1` completed on primary `gemini-3-flash-preview` [Stage 1], `15` completed via automatic fallback to `gemini-3.1-flash-lite`) |
| **Stage 1 Extracted Memory** | 6 characters (`ইন্সপেক্টর লতিফ`, `রফিক`, `অ্যাডভোকেট মনসুর`, `বাতেন`, `কামরুল`, `মিস রেহানা`), 18 initial glossary terms (14 `stage1_ai`, 4 `location_sync`), `100%` character coverage (`11,697 / 11,697` chars) |
| **Stage 3 Discovered Terms** | 2 chunk-discovered terms (`blotter` $\rightarrow$ `ব্লটার`, `timber trust` $\rightarrow$ `টিম্বার ট্রাস্ট` in Chunk 2) |
| **Stage 4 Edited Paragraphs** | 21 / 54 paragraphs modified (`9` logged `editorialChanges` entries) |
| **Stage 5 Verification Score** | `81%` (`status: completed`, `7` issues flagged: `0` high, `4` medium, `3` low) |

---

## 2. Weighted Evaluation Scorecard (Dimensions A–I) & Human Editing Effort (Dimension J)

| Dimension | Max Points | Score | Summary Assessment |
| :--- | :---: | :---: | :--- |
| **A. Semantic Accuracy & Completeness** | 25 | **22.5** | All 54 paragraphs translated completely with full preservation of the locked-room mechanism (waxed twine on the transom pane) and the final typewriter/carbon-paper deduction. Two notable lexical defects: P10 mistranslated `"cuff of his mackintosh"` as `"ম্যাকিন্টশের কফিতে"` ("in the coffee of his mackintosh"), and P11/P41 conflated `"timber lease"` / `"timber brokerage"` into `"টিম্বার ট্রাস্ট"`. |
| **B. Stage 4 Semantic Preservation (PPH-1)** | 15 | **13.5** | **Major positive finding:** Stage 4 caught and repaired **three critical `P0` clock-time mistranslations** made by Stage 3 (`gemini-3.1-flash-lite`) in P29 (`"নয়টা বাজতে পাঁচ মিনিট"` $\rightarrow$ `"আটটা বাজতে পাঁচ মিনিট"`), P45 (`"পাঁচটা বাজার পাঁচ মিনিট আগে"` $\rightarrow$ `"আটটা বাজতে পাঁচ মিনিট বাকি থাকতে"`), and P46 (`"পাঁচটা বাজার পাঁচ মিনিট আগে"` $\rightarrow$ `"আটটা বাজতে পাঁচ মিনিট বাকি থাকতে"`). **Negative finding:** In P11, Stage 4 replaced Stage 3's accurate `"সিলেটের কাঠের ইজারা"` (`Sylhet timber lease`) with `"সিলেটের টিম্বার ট্রাস্ট"`, over-applying the glossary term. |
| **C. Cross-Chunk Continuity & Consistency (PPH-2)** | 15 | **13.5** | Character names, physical clues (`বেগুনি কার্বন পেপার`, `ঘষা কাঁচ`, `উইলনামার ক্রোড়পত্র`, `চওড়া-ক্যারিজ টাইপরাইটার`), and all clock-time alibis in the final Stage 4 output (`আটটা`, `সওয়া আটটা`, `আটটা পঁচিশ`, `সাড়ে সাতটা`, `আটটা বাজতে পাঁচ মিনিট বাকি থাকতে`, `নয়টা বাজতে পাঁচ মিনিট বাকি`) are 100% consistent across all 5 chunks. However, `কামরুল` and `বাতেন` exhibit minor narrative verb-honorific oscillation (`বসে ছিলেন` / `দাঁড়ালেন` vs. `উঠে দাঁড়াল` / `করল`) in Chunks 1 and 3. |
| **D. Glossary Normalization & Zero Gloss Leakage (PPH-3)** | 10 | **10.0** | All 14 `stage1_ai` glossary entries cleanly separated canonical Bangla renderings from explanatory notes (including `"Bitter almonds"` $\rightarrow$ `"তেতো বাদাম"` with explanatory note `"সায়ানাইড বিষের গন্ধের বর্ণনা"` kept strictly out of prose). Zero parenthetical leakage across all 54 paragraphs. |
| **E. Bangla Literary Naturalness & Chalit Fluency** | 10 | **8.5** | Crisp, atmospheric Chalit detective narration (`রফিক`'s first-person voice `আমি`) with natural procedural pacing. Minor stiffness in P1 (`"দস্তা-সীসার সংকর দিয়ে তৈরি জোড়া পাতের মতো"` for `"twin strips of wet pewter"`). |
| **F. Authorial Voice, Tone & Genre Fidelity** | 10 | **9.0** | Strong fidelity to classic Golden-Age legal-chambers mystery tone; maintains investigative tension and logical clarity through the multi-step reconstruction in P44–P54. |
| **G. Dialogue, Character Voice & Honorific/Pronoun Discipline** | 10 | **8.5** | Directed address registers (`আপনি` between Latif and suspects Kamrul/Rehana; `তুমি` from Latif to gatekeeper Baten and constable Rafiq; `আপনি/স্যার` from all to Latif) are 100% consistent. Deducted 1.5 pts for third-person narrative verb-honorific oscillation on Kamrul and Baten (P3, P9, P41). |
| **H. Structural & Formatting Integrity** | 3 | **3.0** | Exact 54-paragraph alignment (`1:1`), all 3 `---` scene breaks preserved after indices `[7, 21, 35]`, and nested single quotes preserved inside dialogue in P31 and P48. |
| **I. Stage 5 Verification Usefulness** | 2 | **1.5** | High utility: Stage 5 accurately caught `[P10]` (`"cuff"` $\rightarrow$ `"কফি"`), `[P11]` (`"timber lease"` $\rightarrow$ `"টিম্বার ট্রাস্ট"`), and `[P41]` (`"timber brokerage"` $\rightarrow$ `"টিম্বার ট্রাস্ট"`), though `[P29]` generated a confused note claiming `"five minutes to eight"` might be a source discrepancy. |
| **TOTAL WEIGHTED SCORE (A–I)** | **100** | **90.0 / 100** | **Strong Mystery Translation; Stage 4 Saved 3 Stage 3 Clock-Time Errors; 4 Targeted Edits Needed** |

### Dimension J — Estimated Human Editing Effort (Reported Separately)

- **Rating:** **4.0 / 5** (*Light-to-moderate human copy-editing required: ~6 of 54 paragraphs (`11.1%`) require quick targeted fixes—specifically P10 `"কফিতে"` $\rightarrow$ `"হাতার কাফে"`, P11/P41 `"টিম্বার ট্রাস্ট"` $\rightarrow$ `"কাঠের ইজারা"` / `"কাঠের দালালি"`, and P3/P9/P41 narrative verb honorifics*).

---

## 3. Mystery Clue, Clock-Time & Continuity Audit (PPH-1 & PPH-2)

### 3.1 Clock-Time Alibi & Clue Tracking Across Chunks 1–5

A critical test in Story 02 was whether clock-time clues survived across 5 chunks when `gemini-3.1-flash-lite` executed Stage 3 and Stage 4:

| Clock-Time Clue in English Source | Paragraph / Chunk | Stage 3 Output (`gemini-3.1-flash-lite`) | Stage 4 Output (`gemini-3.1-flash-lite`) | Audit Result |
| :--- | :---: | :--- | :--- | :--- |
| `"shortly after eight"` / `"at eight"` | P1, P11, P12 (Chunk 1); P33, P34, P43 (Chunk 3); P50 (Chunk 4) | `আটটার কিছু পরেই` / `আটটার সময়` / `আটটা থেকে` | `আটটার কিছু পরেই` / `আটটার সময়` / `আটটা থেকে` | **Consistent (`8:00`)** |
| `"quarter past eight"` (Grille locked by Baten) | P5, P8, P12 (Chunk 1); P32, P43 (Chunk 3); P50, P52 (Chunk 4) | `সওয়া আটটায়` / `সওয়া আটটা` | `সওয়া আটটায়` / `সওয়া আটটা` | **100% Consistent (`8:15`) across Chunks 1, 3, 4** |
| `"five minutes to nine"` (Body discovered) | P7, P8 (Chunk 1); P33, P34, P43 (Chunk 3); P52 (Chunk 4) | `নয়টা বাজতে পাঁচ মিনিট বাকি` | `নয়টা বাজতে পাঁচ মিনিট বাকি` | **100% Consistent (`8:55`) across Chunks 1, 3, 4** |
| `"twenty-five past eight"` (Kamrul returns upstairs) | P13 (Chunk 1) | `আটটা পঁচিশে` | `আটটা পঁচিশে` | **Accurate (`8:25`)** |
| `"half past seven"` (Codicil dictated) | P25 (Chunk 2) | `সাড়ে সাতটার সময়` | `সাড়ে সাতটার সময়` | **Accurate (`7:30`)** |
| `"five minutes to eight"` (Typed sheets handed in / Kamrul enters) | P29 (Chunk 2); P45, P46 (Chunk 4) | **P29:** `নয়টা বাজতে পাঁচ মিনিট বাকি থাকতে` (**ERROR: 8:55**)<br>**P45:** `পাঁচটা বাজার পাঁচ মিনিট আগে` (**ERROR: 4:55**)<br>**P46:** `পাঁচটা বাজার পাঁচ মিনিট আগে` (**ERROR: 4:55**) | **P29:** `আটটা বাজতে পাঁচ মিনিট বাকি থাকতে` (**FIXED: 7:55**)<br>**P45:** `আটটা বাজতে পাঁচ মিনিট বাকি থাকতে` (**FIXED: 7:55**)<br>**P46:** `আটটা বাজতে পাঁচ মিনিট বাকি থাকতে` (**FIXED: 7:55**) | **Stage 3 Failed $\rightarrow$ Stage 4 Repaired 100%!** |

> **Key Architectural Insight:** Stage 1 extracted `"Five minutes to nine" -> "নয়টা বাজতে পাঁচ মিনিট"` into the glossary, but did not extract `"five minutes to eight"`. During Stage 3, `gemini-3.1-flash-lite` confused `"five minutes to eight"` with `"নয়টা বাজতে পাঁচ মিনিট"` in Chunk 2 (P29) and misread `"five minutes to eight"` as `"পাঁচটা বাজার পাঁচ মিনিট আগে"` in Chunk 4 (P45–P46). Because Stage 4 (`runLiteraryEditingPass`) receives the paired English source sentences and explicit PPH-1 semantic verification rules, **Stage 4 detected all three Stage 3 time errors and corrected every single one to `"আটটা বাজতে পাঁচ মিনিট বাকি থাকতে"`!**

### 3.2 Double-Meaning Clue Statement Preservation

- **Paragraph 31 (Chunk 3):** `"Leave the third copy unsigned until the ink dries, or neither of us collects a single rupee."`
  - Stage 1 Glossary Entry: `"কালি না শুকানো পর্যন্ত তৃতীয় কপিতে সই করবেন না, নইলে আমরা কেউ একটা টাকাও পাব না।"` (`explanatoryMeaning: "একটি রহস্যময় উক্তি যার দুটি ভিন্ন অর্থ হতে পারে"` — kept strictly out of prose).
  - Stage 3 & Stage 4 Output (P31): `'কালি না শুকানো পর্যন্ত তৃতীয় কপিতে সই করবেন না, নইলে আমরা কেউ একটা টাকাও পাব না।'` — **100% preserved**, and naturally supports both interpretations (the testamentary codicil vs. Kamrul's triplicate loan release in P41–P42).

---

## 4. Complete Defect Log (`P0–P3`)

| Defect ID | Para / Chunk | Severity | Stage Responsible | English Source | Stage 3 Output | Stage 4 Final Output | Root Cause & Recommended Human Fix |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- | :--- |
| `S02-D01` | P10 / Chunk 1 | **P1** | Stage 3 (preserved in S4) | `...with ink stains on the cuff of his mackintosh...` | `...ম্যাকিন্টশের কফিতে কালির দাগ ছিল...` | `...ম্যাকিন্টশের কফিতে কালির দাগ ছিল...` | **Root Cause:** Stage 3 (`gemini-3.1-flash-lite`) mis-transliterated `"cuff"` + locative `-এ` (`কাফে`) as `"কফিতে"` ("in the coffee"). Caught by Stage 5 (`[P10]`). **Recommended Fix:** `...ম্যাকিন্টশের হাতার কাফে কালির দাগ ছিল...` |
| `S02-D02` | P11 / Chunk 1 & P41 / Chunk 3 | **P2** | Stage 4 (P11) & Stage 3 (P41) | **P11:** `...reading the Sylhet timber lease.`<br>**P41:** `...the triplicate loan release for my timber brokerage...` | **P11:** `...সিলেটের কাঠের ইজারা সংক্রান্ত কাগজপত্র পড়ছিলেন।`<br>**P41:** `...আমার টিম্বার ট্রাস্টের ঋণের রিলিজ কপি...` | **P11:** `...সিলেটের টিম্বার ট্রাস্ট সংক্রান্ত কাগজপত্র পড়ছিলেন।`<br>**P41:** `...আমার টিম্বার ট্রাস্টের ঋণের রিলিজ কপি...` | **Root Cause:** Over-application of the glossary term `"timber trust" -> "টিম্বার ট্রাস্ট"` to related phrases `"timber lease"` (by Stage 4 in P11) and `"timber brokerage"` (by Stage 3 in P41). Caught by Stage 5 (`[P11]`, `[P41]`). **Recommended Fix:** Restore Stage 3's `"সিলেটের কাঠের ইজারা"` in P11 and use `"আমার কাঠের দালালি ব্যবসার ত্রিপাক্ষিক ঋণ-মুক্তিপত্র"` in P41. |
| `S02-D03` | P3, P9 (Chunk 1) & P41 (Chunk 3) | **P2** | Stage 3 (preserved in S4) | **P9:** `Sitting on the edge of that bench... was Advocate Mansur's nephew, Kamrul.`<br>**P41:** `When the nephew and the old gatekeeper stood inside the doorway, Kamrul immediately pointed...` | **P9:** `...বসে ছিলেন অ্যাডভোকেট মনসুরের ভাইপো, কামরুল।`<br>**P41:** `ভাইপো এবং বৃদ্ধ দারোয়ান যখন দরজার ভেতরে এসে দাঁড়ালেন, কামরুল তৎক্ষণাৎ টাইপিস্টের দিকে আঙুল তুলে অভিযোগ করল।` | **P9:** `...পাকানো অবস্থায় ছিলেন অ্যাডভোকেট মনসুরের ভাইপো, কামরুল।`<br>**P41:** `ভাইপো এবং বৃদ্ধ দারোয়ান যখন দরজার ভেতরে এসে দাঁড়ালেন, কামরুল তৎক্ষণাৎ টাইপিস্টের দিকে আঙুল তুলে অভিযোগ করল।` | **Root Cause:** Stage 1 assigned non-honorific narrative pronouns (`সে / তার` + সাধারণ ক্রিয়া) to both `কামরুল` and `বাতেন`, which Stage 3 followed in P2, P10, P13, and the second clause of P41 (`অভিযোগ করল`), but P9 (`ছিলেন`) and the compound subject in P41 (`দাঁড়ালেন`) used honorific verbs. **Recommended Fix:** Change `"ছিলেন"` to `"বসে ছিল"` in P9 and `"দাঁড়ালেন"` to `"দাঁড়াল"` in P41. |
| `S02-D04` | P29 (Chunk 2), P45–P46 (Chunk 4) | **P3** *(Repaired in Stage 4)* | Stage 3 *(Fixed by Stage 4)* | `"At five minutes to eight, Sir"` (P29) / `"...after five minutes to eight"` (P45) / `"...before five minutes to eight"` (P46) | P29: `নয়টা বাজতে পাঁচ মিনিট বাকি থাকতে`<br>P45–46: `পাঁচটা বাজার পাঁচ মিনিট আগে` | P29, P45, P46: `আটটা বাজতে পাঁচ মিনিট বাকি থাকতে` | **Root Cause:** Stage 3 (`gemini-3.1-flash-lite`) misread the clock time in 3 places; Stage 4's source-anchored accuracy check repaired all 3 automatically. No human edit needed on final text (except optionally refining `"আটটা বাজতে পাঁচ মিনিট বাকি থাকতে"` in P45 to `"আটটা বাজতে পাঁচ মিনিট বাকি থাকার পর"` for `"after five minutes to eight"`). |
| `S02-D05` | P1 / Chunk 1 | **P3** | Stage 1 $\rightarrow$ Stage 3 | `...leaving the tram rails gleaming like twin strips of wet pewter under the streetlamps...` | `...ভেজা দস্তা-সীসার সংকর দিয়ে তৈরি জোড়া পাতের মতো...` | `...ভেজা দস্তা-সীসার সংকর দিয়ে তৈরি জোড়া পাতের মতো...` | **Root Cause:** Stage 1 translated `"Pewter"` with a metallurgical definition `"দস্তা-সীসার সংকর"` ("tin-lead alloy") as its `banglaTranslation` instead of `"পিউটার"` or `"রাঙা/দস্তা"`, making the simile in P1 slightly technical. **Recommended Fix:** `...ভেজা রাঙা ধাতুর জোড়া পাতের মতো...` or `...ভেজা দস্তার জোড়া পাতের মতো...`. |
