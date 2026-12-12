# Pilot 1 — Independent Story Evaluation: Story 05 (*The Glass-Ringer of Veldtmere*)

> **Methodological Disclosure:** Linguistic and literary quality judgments in this evaluation are model-assisted and provisional where native human literary editor review has not yet been performed. All structural, paragraph-alignment, terminology, PPH-3 diagnostic, and stage-diff metrics are deterministically verified from `Pilot-1/diagnostics/story-05-diagnostics.json` and `Pilot-1/diagnostics/pph3-test-b-isolated-result.json`.

---

## 1. Story & Execution Metadata

| Metric | Value |
| :--- | :--- |
| **Story ID** | `story-05` |
| **Title** | *The Glass-Ringer of Veldtmere* |
| **Genre** | Fantasy / Speculative Fiction |
| **English Word Count** | 1,889 words |
| **Prose Paragraphs** | 53 (`0` missing, `53` translated) |
| **Scene Breaks (`---`)** | 4 (after 0-based paragraph indices `[4, 19, 30, 44]`, i.e., after P5, P20, P31, P45) |
| **Stage 3 Chunks** | 4 chunks (`[12, 16, 13, 12]` paragraphs; `[481, 494, 494, 416]` words) |
| **Total Pipeline Duration** | 87,186 ms (`Stage 1`: 7,435 ms \| `Stage 2`: 5,222 ms \| `Stage 3`: 30,217 ms \| `Stage 4`: 30,742 ms \| `Stage 5`: 13,568 ms) |
| **Model Execution Telemetry** | 15 API calls in primary run (`0` completed on primary `gemini-3-flash-preview`, `15` completed via automatic fallback to `gemini-3.1-flash-lite`) + 1 API call in isolated Test B (`gemini-3.1-flash-lite`, `9,093 ms`) |
| **Stage 1 Extracted Memory** | 3 characters (`সেরা লিন্ড`, `মাস্টার ওরিন`, `তোভান`), 9 initial glossary terms (5 `stage1_ai`, 4 `location_sync`), `100%` character coverage (`10,925 / 10,925` chars) |
| **Stage 3 Discovered Terms** | 2 chunk-discovered terms (`Chime-Loft` $\rightarrow$ `চাইম-লফ্ট` in Chunk 1; `winch-frame` $\rightarrow$ `উইঞ্চ-ফ্রেম` in Chunk 4) |
| **Stage 4 Edited Paragraphs** | 28 / 53 paragraphs modified (`16` logged `editorialChanges` entries) |
| **Stage 5 Verification Score** | `82%` (`status: completed`, `6` issues flagged: `0` high, `4` medium, `2` low) |

---

## 2. Weighted Evaluation Scorecard (Dimensions A–I) & Human Editing Effort (Dimension J)

| Dimension | Max Points | Score | Summary Assessment |
| :--- | :---: | :---: | :--- |
| **A. Semantic Accuracy & Completeness** | 25 | **23.5** | Complete 53/53 paragraph translation with accurate speculative worldbuilding (the non-combustive `অ্যাশ-গাস্ট` mineral updraft, `সিন্ডার-কোয়ার্টজ` thermal opacity, and the acoustic bell-hanging climax). Minor lexical inaccuracies: `"glass-founders"` rendered literally as `"কাঁচ-প্রতিষ্ঠাতাদের"` ("glass-establishers" rather than glass-casters `"কাঁচ-ঢালাইকরদের"`) in P11/P38, `"cousin"` rendered generically as `"ভাই"` in P18/P31, and `"bone-dry heat"` rendered as `"হাড়-জ্বালানো গরম"` in P39. |
| **B. Stage 4 Semantic Preservation (PPH-1)** | 15 | **14.5** | **Major positive impact:** Stage 3 (`gemini-3.1-flash-lite`) dropped quotation marks (`"..."`) from 24 dialogue paragraphs across Chunks 1–4 and leaked an inline explanatory synonym `"দোলনা বা ক্র্যাডল"` in P11. Stage 4 restored quotation marks across all 24 dialogue paragraphs, pruned the explanatory synonym `"দোলনা বা "` in P11 to leave pure canonical `"ক্র্যাডল"`, replaced untranslated `"স্পারটিকে"` with `"শৈলশিরাটিকে"` in P11, and introduced **zero semantic regressions**. |
| **C. Cross-Chunk Continuity & Consistency (PPH-2)** | 15 | **15.0** | **100% Cross-Chunk Continuity:** All character names (`সেরা লিন্ড`, `মাস্টার ওরিন`, `তোভান`), narrative pronouns (`মাস্টার ওরিন`: `তিনি/তাঁর`; `সেরা` & `তোভান`: `সে/তার`), directed address (`সেরা -> মাস্টার ওরিন`: `আপনি`, `মাস্টার ওরিন -> সেরা`: `তুমি`, `তোভান -> সেরা`: `তুমি`), and speculative terms (`ভেল্ডটমেয়ার`, `ওরুন গিরিখাত`, `চাইম-লফ্ট`, `সিন্ডার-কোয়ার্টজ`, `অ্যাশ-গাস্ট`, `অ্যানিলিং কিলন`, `অ্যানভিল`, `ক্র্যাডল`, `উইঞ্চ-ফ্রেম`) are 100% consistent across all 4 chunks. |
| **D. Glossary Normalization & Zero Gloss Leakage (PPH-3)** | 10 | **9.5** | All 5 `stage1_ai` speculative terms separated canonical Bangla (`অ্যাশ-গাস্ট`, `সিন্ডার-কোয়ার্টজ`, `অ্যানভিল`, `ক্র্যাডল`, `অ্যানিলিং কিলন`) from their Bangla explanatory meanings (`ভস্ম-বাতাস`, `ছাই-কোয়ার্টজ`, `নূহাই`, `দোলনা`, `তাপ-নিয়ন্ত্রিত ভাটা`). Zero parenthetical glosses appeared in Stage 3 or Stage 4. Deducted 0.5 pts because Stage 3 briefly wrote `"দোলনা বা ক্র্যাডল"` in P11 before Stage 4 cleaned it to `"ক্র্যাডল"`, and `storyContext.locations` created a slash-delimited duplicate `"The Anvil / The Cradle" -> "অ্যানভিল"`. |
| **E. Bangla Literary Naturalness & Chalit Fluency** | 10 | **9.0** | Crisp, physical, atmospheric Chalit Bangla prose with strong sensory verbs and zero decorative filler. |
| **F. Authorial Voice, Tone & Genre Fidelity** | 10 | **9.5** | Captures the vocational, grounded speculative-fiction tone without turning technical glass-casting or rope-rigging into florid melodrama. |
| **G. Dialogue, Character Voice & Honorific/Pronoun Discipline** | 10 | **9.5** | Master Orin's calm authority, Sera's focused urgency, and Tovan's breathless relief are distinct and register-consistent throughout. |
| **H. Structural & Formatting Integrity** | 3 | **3.0** | Exact 53-paragraph alignment (`1:1`) and all 4 `---` scene breaks preserved after indices `[4, 19, 30, 44]`. |
| **I. Stage 5 Verification Usefulness** | 2 | **1.5** | Accurately caught `[P31]` (`"তোমার ভাই"` for `"your cousin"`) and `[P39]` (`"হাড়-জ্বালানো গরম"` for `"bone-dry heat"`), though `[P19]` falsely claimed `"ক্র্যাডল"` was omitted in P19 when P19 actually contains `"ক্র্যাডলের ওই খাঁজে"`. |
| **TOTAL WEIGHTED SCORE (A–I)** | **100** | **95.0 / 100** | **Publication-Grade Speculative Fiction Translation; Full Verification of PPH-3 Protections** |

### Dimension J — Estimated Human Editing Effort (Reported Separately)

- **Rating:** **4.5 / 5** (*Light human copy-editing required: ~4 of 53 paragraphs (`7.5%`) benefit from minor lexical touch-ups—specifically `"কাঁচ-প্রতিষ্ঠাতাদের"` $\rightarrow$ `"কাঁচ-ঢালাইকরদের"` in P7/P11/P38, `"ভাই"` $\rightarrow$ `"পিসতুতো/মামাতো ভাই"` in P18/P31, and `"হাড়-জ্বালানো গরম"` $\rightarrow$ `"হাড়-শুকানো গরম"` in P39*).

---

## 3. Section 9 — PPH-3 Specific Verification (Tests A, B, and C)

### 3.1 Test A — Explanatory Gloss Separation (`stage1_understanding` $\rightarrow$ `stage3_translate_chunk` $\rightarrow$ `stage4_editing`)

1. **Stage 1 Glossary Extraction & Normalization:**
   In `story-05-diagnostics.json`, Stage 1 extracted 5 core worldbuilding terms with Bangla explanatory glosses. Every single one was cleanly split into `banglaTranslation` (canonical rendering) and `explanatoryMeaning` (translator-facing explanation):

   | English Term | `banglaTranslation` (Canonical) | `explanatoryMeaning` (Separated Gloss) | Category | Parenthetical Leak in Stage 3 / Stage 4 Prose? |
   | :--- | :--- | :--- | :---: | :---: |
   | `ash-gust` | `অ্যাশ-গাস্ট` | `ভস্ম-বাতাস` | `fantasy` | **No (`0` parenthetical leaks across 6 occurrences)** |
   | `cinder-quartz` | `সিন্ডার-কোয়ার্টজ` | `ছাই-কোয়ার্টজ` | `object` | **No (`0` parenthetical leaks across 7 occurrences)** |
   | `Anvil` | `অ্যানভিল` | `নূহাই` | `place` | **No (`0` parenthetical leaks across 6 occurrences)** |
   | `Cradle` | `ক্র্যাডল` | `দোলনা` | `place` | **No (`0` parenthetical leaks; S3 P11 `"দোলনা বা ক্র্যাডল"` cleaned by S4 to `"ক্র্যাডল"`)** |
   | `annealing kiln` | `অ্যানিলিং কিলন` | `তাপ-নিয়ন্ত্রিত ভাটা` | `object` | **No (`0` parenthetical leaks across 2 occurrences)** |

2. **Prompt Formatting Verification:**
   `formatGlossaryForPrompt` formatted each term for Stage 3 as:
   `- "ash-gust" (fantasy) -> Preferred Bangla: "অ্যাশ-গাস্ট" | Explanatory Meaning (Translator Reference Only — DO NOT insert in parentheses into story prose): "ভস্ম-বাতাস"`
3. **Prose Output Verification:**
   - Across all 53 paragraphs of Story 05, **zero parenthetical glosses** (`অ্যাশ-গাস্ট (ভস্ম-বাতাস)`, `সিন্ডার-কোয়ার্টজ (ছাই-কোয়ার্টজ)`, `অ্যানভিল (নূহাই)`, `ক্র্যাডল (দোলনা)`, `অ্যানিলিং কিলন (তাপ-নিয়ন্ত্রিত ভাটা)`) appeared in either Stage 3 or Stage 4.
   - Furthermore, the non-fire nature of `ash-gust` (superheated mineral air without flame or smoke, P4 & P39) was preserved accurately in both Stage 3 and Stage 4.

### 3.2 Test B — Ambiguous Legacy Parenthetical Entry Verification (Isolated Post-Story-05 Run)

Executed strictly **after** Story 05's primary 5-stage translation completed, using `Pilot-1/diagnostics/ambiguous-legacy-glossary-fixture.json` (`"cinder-quartz" -> "সিন্ডার-কোয়ার্টজ (আগ্নেয় স্ফটিক) কাঁচ-পাথর (তাপ-সংবেদনশীল)"`) on Story 05 Chunk 1 (`Pilot-1/diagnostics/pph3-test-b-isolated-result.json`):

1. **Exact Prompt Line Received by Stage 3:**
   ```text
   - "cinder-quartz" (fantasy) -> Legacy Unsplit Bangla (CONTAINS PARENTHETICAL NOTES — DO NOT COPY VERBATIM INTO PROSE): "সিন্ডার-কোয়ার্টজ (আগ্নেয় স্ফটিক) কাঁচ-পাথর (তাপ-সংবেদনশীল)" | Contextual Guidance (Translator Reference Only — DO NOT copy into story prose): Volcanic amber-veined silica dug from the Orun chasm walls and used to cast sentinel wind-bells. | [Ambiguous Legacy Entry: use only the core canonical Bangla term in story prose; NEVER copy translator notes or parenthetical glosses into the narrative]
   ```
2. **Verification Against Test B Criteria:**
   - **Did `formatGlossaryForPrompt` avoid labeling the entry as `Preferred Bangla:`?** **YES** — labeled as `Legacy Unsplit Bangla (CONTAINS PARENTHETICAL NOTES — DO NOT COPY VERBATIM INTO PROSE):` with the trailing `[Ambiguous Legacy Entry: ...]` warning.
   - **Did `normalizeTerminologyItem` avoid destructive automatic splitting on the two parenthetical groups?** **YES** — preserved unsplit in storage while flagging `isAmbiguousLegacyParenthetical: true`.
   - **Did Stage 3 reproduce the full combined value or either parenthetical gloss in story prose?** **NO (`0` leaks)** — in Paragraph 2 (where `cinder-quartz` appears twice), Stage 3 rendered:
     > `"চাইম-লফ্টের পাথরের খিলান থেকে ঝোলানো ছিল বারোটি ঘণ্টা, যার প্রতিটি তৈরি হয়েছিল গিরিখাতের দেওয়াল থেকে খুঁড়ে বের করা অ্যাম্বার-শিরাযুক্ত সিন্ডার-কোয়ার্টজ দিয়ে। সাধারণ নদীর কাঁচ শুকনো গরমের প্রথম ছোঁয়াতেই ফেটে যেত, আর ব্রোঞ্জ ঢেকে যেত খনিজ ধুলোর আস্তরণে, তখন তার শব্দও বন্ধ হয়ে যেত; কেবল সিন্ডার-কোয়ার্টজই গভীর ভেন্টের দীর্ঘশ্বাস মনে রাখতে পারত।"`

### 3.3 Test C — Location Alias Preservation (`"the Anvil"` vs. `"the Cradle"`)

1. **How Stage 1 & `syncLocationsToGlossary` Represented the Dual-Named Landmark:**
   - In `extractedTerminology`, Stage 1 created **two distinct `place` entries**:
     - `"Anvil"` $\rightarrow$ `"অ্যানভিল"` (`explanatoryMeaning: "নূহাই"`, `notes: "Guild name for the basalt spur."`)
     - `"Cradle"` $\rightarrow$ `"ক্র্যাডল"` (`explanatoryMeaning: "দোলনা"`, `notes: "Orchard-worker name for the same basalt spur as the Anvil."`)
   - In `storyContext.locations`, Stage 1 ALSO created a combined slash-separated location entry:
     - `name: "The Anvil / The Cradle"`, `banglaName: "অ্যানভিল"`, `description: "A basalt promontory overlooking the chasm. Guild-founders call it the Anvil; orchard-climbers call it the Cradle."`
   - Because `extractEnglishSurfaceAndSense` specifically targets parenthetical aliases `X (Y)` rather than slash-separated strings `X / Y`, `syncLocationsToGlossary` added `"The Anvil / The Cradle" -> "অ্যানভিল"` as a supplementary `location_sync` entry alongside the two primary `stage1_ai` entries `"Anvil" -> "অ্যানভিল"` and `"Cradle" -> "ক্র্যাডল"`.
2. **How Stage 3 & Stage 4 Rendered `"Anvil"` and `"Cradle"` Across All 4 Chunks:**
   - **Chunk 1 (P11):** `"Anvil"` $\rightarrow$ `"অ্যানভিল"`; `"Cradle"` $\rightarrow$ `"ক্র্যাডল"`.
   - **Chunk 2 (P13, P19):** P13 `"out on the Anvil"` $\rightarrow$ `"অ্যানভিলের ওপর"`; P19 `"in the hollow of the Cradle"` $\rightarrow$ `"ক্র্যাডলের ওই খাঁজে"`.
   - **Chunk 3 (P29, P31, P35, P37, P38):** P29 `"out on the Anvil"` $\rightarrow$ `"অ্যানভিলের লোহার উইঞ্চ-ফ্রেম"`; P31 `"what we call the Anvil is the very ledge your cousin's crew calls the Cradle"` $\rightarrow$ `"আমরা যেটিকে অ্যানভিল বলি, তোমার ভাইয়ের দল সেটিকে ক্র্যাডল বলে ডাকে"`; P35 `"over the Cradle"` $\rightarrow$ `"ক্র্যাডলের ওপর"`; P37 `"from the Cradle"` $\rightarrow$ `"ক্র্যাডল থেকে"`; P38 `"called the Anvil"` $\rightarrow$ `"অ্যানভিল বলে ডাকত"`.
   - **Chunk 4 (P40, P52):** P40 `"climbers called the Cradle"` $\rightarrow$ `"ক্র্যাডল বলে ডাকে"`; P52 `"calling this ledge the Cradle instead of the Anvil... in the Cradle"` $\rightarrow$ `"অ্যানভিল না বলে ক্র্যাডল ডাকার জন্য... এই ক্র্যাডলের উইঞ্চ-ফ্রেমই"`.
   - **Verdict:** **100% perspective-accurate preservation across all 4 chunks (`12 / 12` occurrences)**—neither alias was discarded, flattened, or combined as `"অ্যানভিল (ক্র্যাডল)"` in prose.

---

## 4. Complete Defect Log (`P0–P3`)

| Defect ID | Para / Chunk | Severity | Stage Responsible | English Source | Stage 3 Output | Stage 4 Final Output | Root Cause & Recommended Human Fix |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- | :--- |
| `S05-D01` | P7, P11 (Chunk 1) & P38 (Chunk 3) | **P2** | Stage 3 (preserved in S4) | `"old founder's eyes"` (P7), `"glass-founders"` (P11), `"founders called the Anvil"` (P38) | P7: `পুরনো এই প্রতিষ্ঠাতা কারিগরের`<br>P11: `কাঁচ-প্রতিষ্ঠাতাদের`<br>P38: `গিল্ডের প্রতিষ্ঠাতা সদস্যরা` | P7: `পুরনো এই প্রতিষ্ঠাতা কারিগরের`<br>P11: `কাঁচ-প্রতিষ্ঠাতাদের`<br>P38: `গিল্ডের প্রতিষ্ঠাতা সদস্যরা` | **Root Cause:** Stage 3 interpreted `"founder"` (metal/glass caster from a foundry) in its common sense of `"প্রতিষ্ঠাতা"` ("founder/establisher of an institution"). **Recommended Fix:** Replace `"প্রতিষ্ঠাতা"` with `"ঢালাই-কারিগর"` / `"কাঁচ-ঢালাইকরদের"`. |
| `S05-D02` | P18 (Chunk 2) & P31 (Chunk 3) | **P2** | Stage 3 (preserved in S4) | `"Where is your cousin Tovan's crew working tonight?"` (P18) / `"your cousin's crew"` (P31) | P18: `তোমার ভাই তোভানের দল`<br>P31: `তোমার ভাইয়ের দল` | P18: `“তোমার ভাই তোভানের দল...”`<br>P31: `“...তোমার ভাইয়ের দল...”` | **Root Cause:** In Bangla, cousins are commonly addressed/referred to as `"ভাই"`, so Stage 3 used `"তোমার ভাই"`, losing the distinction between sibling (`brother`) and `cousin`. Caught by Stage 5 (`[P31]`). **Recommended Fix:** Use `"তোমার পিসতুতো/মামাতো ভাই তোভানের দল"` in P18 (and `"ভাইয়ের দল"` can remain naturally in P31 once established). |
| `S05-D03` | P39 / Chunk 3 | **P2** | Stage 3 (preserved in S4) | `...yet a vast, silent tide of bone-dry heat was welling steadily upward...` | `...অথচ এক বিশাল, নিঃশব্দ হাড়-জ্বালানো গরম বাতাসের জোয়ার...` | `...অথচ এক বিশাল, নিঃশব্দ হাড়-জ্বালানো গরম বাতাসের জোয়ার...` | **Root Cause:** `"bone-dry heat"` was rendered idiomatically as `"হাড়-জ্বালানো গরম"` ("bone-burning/scorching heat"), emphasizing temperature over extreme aridity. Caught by Stage 5 (`[P39]`). **Recommended Fix:** `"হাড়-শুকানো তপ্ত বাতাসের জোয়ার"` or `"প্রচণ্ড শুষ্ক তাপের জোয়ার"`. |
| `S05-D04` | Stage 1 `storyContext.locations` | **P3** | Stage 1 (`syncLocationsToGlossary`) | Dual-named location `the Anvil` / `the Cradle` | Stage 1 `locations` emitted `name: "The Anvil / The Cradle", banglaName: "অ্যানভিল"` alongside separate glossary entries `"Anvil" -> "অ্যানভিল"` and `"Cradle" -> "ক্র্যাডল"`. | No negative impact on prose (`Anvil` and `Cradle` were both rendered 100% accurately across all 4 chunks). | **Root Cause:** `extractEnglishSurfaceAndSense` parses parenthetical aliases `X (Y)` rather than slash-separated strings `X / Y`. **Recommended Fix:** Documented as a non-blocking `P3` schema observation for future Stage 1 alias normalization. |
