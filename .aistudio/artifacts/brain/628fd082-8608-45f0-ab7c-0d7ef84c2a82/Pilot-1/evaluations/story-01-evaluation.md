# Pilot 1 — Independent Story Evaluation: Story 01 (*The Apricot Pit*)

> **Methodological Disclosure:** Linguistic and literary quality judgments in this evaluation are model-assisted and provisional where native human literary editor review has not yet been performed. All structural, paragraph-alignment, terminology, and stage-diff metrics are deterministically verified from `Pilot-1/diagnostics/story-01-diagnostics.json`.

---

## 1. Story & Execution Metadata

| Metric | Value |
| :--- | :--- |
| **Story ID** | `story-01` |
| **Title** | *The Apricot Pit* |
| **Genre** | Literary Fiction |
| **English Word Count** | 1,803 words |
| **Prose Paragraphs** | 59 (`0` missing, `59` translated) |
| **Scene Breaks (`---`)** | 3 (after 0-based paragraph indices `[18, 34, 47]`, i.e., after P19, P35, P48) |
| **Stage 3 Chunks** | 4 chunks (`[17, 17, 14, 11]` paragraphs; `[494, 477, 472, 357]` words) |
| **Total Pipeline Duration** | 180,126 ms (`Stage 1`: 17,459 ms \| `Stage 2`: 12,040 ms \| `Stage 3`: 78,023 ms \| `Stage 4`: 62,800 ms \| `Stage 5`: 9,799 ms) |
| **Model Execution Telemetry** | 15 API calls (`7` completed on primary `gemini-3-flash-preview`, `8` completed via automatic fallback to `gemini-3.1-flash-lite`) |
| **Stage 1 Extracted Memory** | 4 characters (`নাইমা`, `জালাল মামা`, `বিশু`, `মোজাম্মেল`), 16 initial glossary terms (12 `stage1_ai`, 4 `location_sync`), `100%` character coverage (`10,386 / 10,386` chars) |
| **Stage 3 Discovered Terms** | 1 chunk-discovered term (`Agricultural officer` $\rightarrow$ `কৃষি কর্মকর্তা` in Chunk 3) |
| **Stage 4 Edited Paragraphs** | 22 / 59 paragraphs modified (`11` logged `editorialChanges` entries) |
| **Stage 5 Verification Score** | `93%` (`status: completed`, `4` issues flagged: `0` high, `1` medium, `3` low) |

---

## 2. Weighted Evaluation Scorecard (Dimensions A–I) & Human Editing Effort (Dimension J)

| Dimension | Max Points | Score | Summary Assessment |
| :--- | :---: | :---: | :--- |
| **A. Semantic Accuracy & Completeness** | 25 | **23.5** | Complete 59/59 paragraph translation with zero omissions or hallucinations; minor lexical imprecision in P32 (`"coaxed"` $\rightarrow$ `"তোয়াজ করলে"`) and P54 (`"echoes too much"` $\rightarrow$ `"বড্ড বেশি ফাঁকা লাগে"`). |
| **B. Stage 4 Semantic Preservation (PPH-1)** | 15 | **13.5** | Stage 4 fixed a Stage 3 hallucination in P12 (`"নোনা বাতাস"` $\rightarrow$ `"স্যাঁতসেঁতে বাতাস"` for inland Padma river air) and a verb typo in P58 (`"পুঁতপো"` $\rightarrow$ `"পুঁতো"`), but dropped `"brass-fitted"` in P36 (`"বগলে গুটানো লিনেন মাপার ফিতে"`) and softened `"echoes"` to `"ফাঁকা লাগে"` in P54. |
| **C. Cross-Chunk Continuity & Consistency (PPH-2)** | 15 | **14.5** | Character names (`নাইমা`, `জালাল মামা`, `বিশু`, `মোজাম্মেল`), narrative registers (`জালাল মামা`: `তিনি/তাঁর`; `নাইমা`, `বিশু`, `মোজাম্মেল`: `সে/তার`), directed address (`নাইমা -> মামা`: `আপনি`, `মামা -> নাইমা`: `তুমি`, `মোজাম্মেল -> মামা/নাইমা`: `আপনি`, `মামা -> মোজাম্মেল`: `তুমি`), and clock times (`নয়টার সময়`, `সাড়ে আটটার মধ্যে`, `নয়টা বেজে ছয় মিনিটে`) remained consistent across all 4 chunks. Minor lexical variation between `"বীজের বাক্স"` (used consistently across Chunks 1–4) and `"ড্রেন"` (P40) vs. `"পরিখা"` (P47). |
| **D. Glossary Normalization & Zero Gloss Leakage (PPH-3)** | 10 | **10.0** | All 12 Stage 1 terms with explanatory glosses separated `banglaTranslation` from `explanatoryMeaning`. Zero parenthetical definitions or English explanations leaked into narrative prose or dialogue. |
| **E. Bangla Literary Naturalness & Chalit Fluency** | 10 | **9.0** | Quiet, tactile Chalit Bangla prose with natural syntax and zero Sadhu-bhasha contamination. Restraint instructions prevented decorative reduplication spam. |
| **F. Authorial Voice, Tone & Genre Fidelity** | 10 | **9.5** | Captures the understated grief, domestic stillness, and material specificity (ceramic restoration, surveying, orchard care) of the English literary fiction manuscript. |
| **G. Dialogue, Character Voice & Honorific/Pronoun Discipline** | 10 | **9.5** | Distinct speaking voices: Jalal Mama's measured teacherly composure, Naima's restrained brevity, and Mozammel's respectful provincial professionalism (`"আসসালামু আলাইকুম, মাস্টার-মশাই"`, `"ফলবাগানের মধ্যেই, আপা"`). |
| **H. Structural & Formatting Integrity** | 3 | **3.0** | Exact 59-paragraph alignment (`1:1`), all 3 `---` scene breaks preserved after indices `[18, 34, 47]`, and italicization preserved on Bishu's note in P24 (`*কালিম্পং-এর রাস্তার ধার, উনিশে নভেম্বর—সত্তরটা হিমরাত পার হলে বুনে দিও।*`) and units `*কাঠা*` / `*ছটাক*` in P41. |
| **I. Stage 5 Verification Usefulness** | 2 | **1.5** | Flagged 4 low/medium items with 0 false high-severity alarms; accurately noted the borrowed word `"ড্রেন"` in P40, though missed the Stage 4 omission of `"brass-fitted"` in P36. |
| **TOTAL WEIGHTED SCORE (A–I)** | **100** | **94.0 / 100** | **Publication-Grade Draft Requiring Light Human Copy-Editing** |

### Dimension J — Estimated Human Editing Effort (Reported Separately)

- **Rating:** **4.5 / 5** (*Light human copy-editing required: ~5 of 59 paragraphs (`8.5%`) benefit from minor word-choice or detail touch-ups; 0 structural or plot repairs needed*).

---

## 3. Cross-Chunk Continuity & PPH-1 / PPH-2 / PPH-3 Verification

### 3.1 Character Name, Pronoun & Honorific Continuity Across Chunks 1–4 (PPH-2)

| Character | Chunk 1 (P1–P17) | Chunk 2 (P18–P34) | Chunk 3 (P35–P48) | Chunk 4 (P49–P59) | Continuity Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Naima (`নাইমা`)** | Narrative: `সে / তার` (`করল`, `বসল`); to Jalal Mama: implicit respectful | Narrative: `সে / তার` (`তুলল`, `বলল`); refers to Bishu as `ও / ওর` | Narrative: `সে / তার` (`দিল`, `বলল`); Mozammel addresses her as `আপা` (`আপনি`) | Narrative: `সে / তার`; addresses Jalal Mama explicitly with `আপনি` (P53: `"আপনার সত্যিই কোনো আপত্তি নেই তো, মামা?"`) | **100% Consistent** |
| **Jalal Mama (`জালাল মামা`)** | Narrative: `তিনি / তাঁর` (`ফোটাচ্ছিলেন`, `বললেন`, `দাঁড়ালেন`); to Naima: `তুমি` (P6: `"নিয়েছ?"`) | Narrative: `তিনি / তাঁর` (`বললেন`, `চাইলেন না`); to Naima: `তুমি` (P19: `"তোমারটা"`) | Narrative: `তিনি / তাঁর` (`উঠে দাঁড়িয়ে বললেন`, `তাকালেন`); to Mozammel: `তুমি` (P39: `"উপরে এসো"`, P46: `"বোলো"`, P48: `"যাও... তুমি"`) | Narrative: `তিনি / তাঁর` (`দাঁড়িয়ে রইলেন`, `জিজ্ঞেস করলেন`, `বললেন`); to Naima: `তুমি` (P50, P52, P54, P58: `"পুঁতো"`) | **100% Consistent** |
| **Bishu (`বিশু`)** | Mentioned in P14–P15 as `বিশু` | Narrative & dialogue: `বিশু`, `সে / ও / ওর` (`ফিরেছিল`, `লাগিয়েছিল`, `করত`) | Mozammel refers to him respectfully as `"আপনার প্রয়াত ভাই"` (`ব্যবহার করতেন`) | Referenced via his tools and seed-cabinet | **100% Consistent** |
| **Mozammel (`মোজাম্মেল`)** | Mentioned in P1, P16 as `মোজাম্মেল` (`সে`) | Not present | Narrative: `সে / তার` (`ঢুকল`, `বলল`, `বুলাল`); addresses Jalal Mama as `"মাস্টার-মশাই"` (`আপনি`) and Naima as `"আপা"` (`আপনি`) | Mentioned in P49, P56 (`মোজাম্মেলের`, `মোজাম্মেল`) | **100% Consistent** |

### 3.2 Stage 4 Semantic Preservation Analysis (PPH-1)

- **Beneficial Stage 4 Corrections:**
  1. **Paragraph 12 (Semantic Fix):** Stage 3 rendered `"the river air finds its way into everything"` as `"নদীর এই নোনা বাতাস"` ("salty river air"—inappropriate for the freshwater Padma at Rajshahi/Ghoramara). Stage 4 corrected `"নোনা বাতাস"` to `"স্যাঁতসেঁতে বাতাস"` ("damp air"), aligning with the story's winter damp motif.
  2. **Paragraph 42 (Honorific Polish):** Stage 3 used conversational `"ওনার শ্যালক"`, which Stage 4 refined to standard literary `"তাঁর শ্যালক"`.
  3. **Paragraph 58 (Morphological Fix):** Stage 3 produced the malformed imperative `"পুঁতপো"` for `"Put it six inches from the masonry"`. Stage 4 corrected it to the valid `তুমি`-imperative `"পুঁতো"`.
- **Stage 4 Regressions / Losses Identified:**
  1. **Paragraph 36 (`P2` Minor Detail Omission):** Stage 3 attempted to translate `"a rolled brass-fitted linen tape"` as `"পিতলের কবজি লাগানো লিনেন মাপার ফিতে"` (mistranslating `"brass-fitted"` as `"পিতলের কবজি লাগানো"`). Stage 4 removed the awkward phrase and simplified to `"গুটানো লিনেন মাপার ফিতে"` ("rolled linen measuring tape"), restoring `"rolled"` (`গুটানো`) which Stage 3 had dropped, but omitting `"brass-fitted"`.
  2. **Paragraph 54 (`P2` Metaphor Flattening):** Stage 3 translated `"A room with nothing old in it echoes too much when one reads at night"` literally as `"পুরানো কোনো জিনিস না থাকলে রাতে বই পড়ার সময় ঘরটা বড্ড বেশি প্রতিধ্বনিত হয়"`. Stage 4 replaced `"প্রতিধ্বনিত হয়"` ("echoes") with `"ফাঁকা লাগে"` ("feels too empty"), making the Bangla more idiomatic at the cost of the acoustic metaphor `"echoes"`.

### 3.3 Stage 1 Glossary Normalization Verification (PPH-3)

- Stage 1 extracted 12 `stage1_ai` terms, each with an English `explanatoryMeaning` stored strictly in `explanatoryMeaning` (e.g., `Apricot pit` $\rightarrow$ `banglaTranslation: "এপ্রিকট ফলের আঁটি"`, `explanatoryMeaning: "The hard seed inside an apricot."`; `Mustard cake` $\rightarrow$ `banglaTranslation: "সরষের খৈল"`).
- **Result:** `0` explanatory glosses or parenthetical notes appeared in Stage 3 or Stage 4 prose.

---

## 4. Complete Defect Log (`P0–P3`)

| Defect ID | Para / Chunk | Severity | Stage Responsible | English Source | Stage 3 Output | Stage 4 Final Output | Root Cause & Recommended Human Fix |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- | :--- |
| `S01-D01` | P36 / Chunk 3 | **P2** | Stage 3 (awkward) $\rightarrow$ Stage 4 (omission) | `...and a rolled brass-fitted linen tape under his arm.` | `...আর বগলে পিতলের কবজি লাগানো লিনেন মাপার ফিতে নিয়ে উঠোনে ঢুকল।` | `...আর বগলে গুটানো লিনেন মাপার ফিতে নিয়ে মোজাম্মেল উঠোনে ঢুকল।` | **Root Cause:** Stage 3 misrendered `"brass-fitted"` as `"পিতলের কবজি লাগানো"` and omitted `"rolled"`; Stage 4 restored `"গুটানো"` (`rolled`) and pruned the erroneous `"কবজি লাগানো"`, dropping `"brass-fitted"`. **Recommended Fix:** `...আর বগলে পিতলের বেড় দেওয়া গুটানো লিনেন মাপার ফিতে নিয়ে মোজাম্মেল উঠোনে ঢুকল।` |
| `S01-D02` | P54 / Chunk 4 | **P2** | Stage 4 | `"A room with nothing old in it echoes too much when one reads at night," he replied simply.` | `“পুরানো কোনো জিনিস না থাকলে রাতে বই পড়ার সময় ঘরটা বড্ড বেশি প্রতিধ্বনিত হয়,” তিনি সহজভাবে উত্তর দিলেন।` | `“পুরানো কোনো জিনিস না থাকলে রাতে বই পড়ার সময় ঘরটা বড্ড বেশি ফাঁকা লাগে,” তিনি সহজভাবে উত্তর দিলেন।` | **Root Cause:** Stage 4 replaced the stiff passive `"প্রতিধ্বনিত হয়"` with `"ফাঁকা লাগে"` ("feels empty"), losing the auditory image of `"echoes"`. **Recommended Fix:** `“পুরোনো কোনো জিনিস না থাকলে রাতে বই পড়ার সময় ঘরটায় বড্ড বেশি প্রতিধ্বনি ওঠে,” তিনি সহজভাবে উত্তর দিলেন।` |
| `S01-D03` | P32 / Chunk 2 | **P3** | Stage 4 | `"He always believed hill fruit would take to alluvial soil if one coaxed it long enough,"` | `“সে সব সময় বিশ্বাস করত যে যথেষ্ট যত্ন নিলে পাহাড়ি ফলও এই পলিমাটিতে মানিয়ে নেবে,”` | `“সে সব সময় বিশ্বাস করত যে যথেষ্ট তোয়াজ করলে পাহাড়ি ফলও এই পলিমাটিতে মানিয়ে নেবে,”` | **Root Cause:** Stage 4 changed Stage 3's `"যত্ন নিলে"` to `"তোয়াজ করলে"` to capture `"coaxed"`, which is slightly colloquial/personified, though acceptable in Jalal Mama's affectionate wryness. **Recommended Fix:** Optional: `"যথেষ্ট সাধ্যসাধনা করলে"` or keep `"যথেষ্ট যত্নআত্তি করলে"`. |
| `S01-D04` | P40 vs P47 / Chunk 3 | **P3** | Stage 4 | `...along the drainage ditch...` (P40) / `...go round to the ditch now...` (P47) | P40: `ড্রেন বরাবর` / P47: `ড্রেনের ওদিকে` | P40: `ড্রেন বরাবর` (P41: `ড্রেন পর্যন্ত`) / P47: `পরিখার ওদিকে` | **Root Cause:** Stage 4 replaced `"ড্রেনের"` with `"পরিখার"` in P47 to match P45 (`"পচা পাতার সরু পরিখাটা"`), while P40–P41 retained `"ড্রেন"`. **Recommended Fix:** Use `"নালার"` or `"খাতের"` consistently in P40, P41, and P47. |
| `S01-D05` | P54 / Chunk 4 | **P3** | Stage 3 (preserved in S4) | `He glanced down at her closed right hand, where she still held the folded square of tracing paper.` | `তারপর তিনি তার মুষ্টিবদ্ধ ডান হাতের দিকে তাকালেন, যেখানে সে তখনও সেই ভাজ করা চারকোনা ট্রেসিং পেপারটা ধরে রেখেছিল।` | `তারপর তিনি তার মুষ্টিবদ্ধ ডান হাতের দিকে তাকালেন, যেখানে সে তখনও সেই ভাজ করা চারকোনা ট্রেসিং পেপারটা ধরে রেখেছিল।` | **Root Cause:** Ambiguous pronoun `"তার মুষ্টিবদ্ধ ডান হাতের দিকে"` (could read as his own hand rather than Naima's hand) and typo `"ভাজ"` (missing चंद्रবিন্দু `ভাঁজ`). **Recommended Fix:** `তারপর তিনি নাইমার মুষ্টিবদ্ধ ডান হাতের দিকে তাকালেন, যেখানে সে তখনও সেই ভাঁজ করা চারকোনা ট্রেসিং পেপারটা ধরে রেখেছিল।` |
