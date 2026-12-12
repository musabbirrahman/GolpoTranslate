# GolpoTranslate — Pilot 1.5 Blinded Review Synthesis & Concordance Audit

- **Milestone:** Pilot 1.5 — Blinded External Evaluation Synthesis & Cross-Audit vs. Pilot 1
- **Date:** November 11, 2026
- **Reviewed Corpus:** 5 Stories (`273` reconciled prose paragraphs, `9,229` pure prose English words, `16` scene breaks)
- **Reviewer Provenance Disclosure:** The five completed review packets (`completed-reviews/story-01..05-completed-review.md`) explicitly disclose that they were produced by **Muse (an external AI assistant operating under the blinded Pilot 1.5 protocol, without access to Pilot 1's Stage 3 drafts, Stage 5 automated findings, or Argon's evaluation scores)** rather than a native human literary editor.

---

## 1. Executive Summary of Pilot 1.5 Blinded Review Results

Across all five stories (`273` paragraphs), the blinded Pilot 1.5 evaluation independently confirmed that **zero stories require re-translation** (`0 / 5` rated *Heavy Rewrite* or *Not Acceptable*). Every translation was judged to read as fluent, atmospheric Chalit Bangla with strong literary voice and intact narrative structure, while surfacing **7 Major defects** (localized meaning, measurement, or pronoun-register errors) and **13 Moderate defects** (primarily cross-chunk object terminology splits and local calques) that require human editorial correction before publication.

### Summary Table: Pilot 1.5 Blinded Review Verdicts & Dimension Scores (1–5 Scale)

| Story ID | Title & Genre | Sem. Fidelity | Natural Bangla | Literary Voice | Emotional Nuance | Dialogue Registers | Narrative Continuity | Term Consistency | No Omission / Gloss Leak | Standalone Readability | **Mean (1–5)** | **Major / Mod / Min Defects** | **Estimated Human Editing Effort** | **Final Publication Verdict** |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **`story-01`** | *The Apricot Pit* (Literary) | 4 | 5 | 5 | 5 | 5 | 5 | 4 | 4 | 5 | **4.67 / 5** | `0 / 1 / 8` | **Light Line-Editing** (`15–25 min`) | **Publication-Ready After Light Human Line-Editing** |
| **`story-02`** | *The Third Carbon at Curzon Lane* (Mystery) | 3 | 4 | 4 | 4 | 5 | 4 | 3 | 4 | 4 | **3.89 / 5** | `2 / 3 / 6` | **Moderate Substantive Editing** (`45–60 min`) | **Requires Moderate Substantive Revision Before Publication** |
| **`story-03`** | *Muted Microphone* (Contemporary) | 3 | 4 | 4 | 4 | 3 | 4 | 3 | 4 | 4 | **3.67 / 5** | `2 / 2 / 14` | **Light Line-Editing** (`20–30 min`) | **Publication-Ready After Light Human Line-Editing** |
| **`story-04`** | *The Indigo Measurer's Chain* (Historical) | 3 | 4 | 4 | 4 | 3 | 5 | 3 | 4 | 4 | **3.78 / 5** | `2 / 3 / 8` | **Moderate Substantive Editing** (`~60 min`) | **Requires Moderate Substantive Revision Before Publication** |
| **`story-05`** | *The Glass-Ringer of Veldtmere* (Fantasy) | 3 | 4 | 4 | 4 | 3 | 4 | 3 | 4 | 4 | **3.67 / 5** | `1 / 4 / 14` | **Light Line-Editing** (`35–45 min`) | **Publication-Ready After Light Human Line-Editing** |
| **Corpus Mean / Total** | **5 Stories (`273` Paragraphs)** | **3.20** | **4.20** | **4.20** | **4.20** | **3.80** | **4.40** | **3.20** | **4.00** | **4.20** | **3.93 / 5** (`78.7%`) | **`7` Major / `13` Mod / `50` Min** | **~3.0–3.5 hours total** (`~35–42 min/story`) | **3 Light Line-Edit / 2 Moderate Revision / 0 Re-Translation** |

---

## 2. Cross-Audit & Concordance Analysis: Pilot 1.5 Blinded Review vs. Pilot 1 Internal Evaluation

Comparing the blinded Pilot 1.5 review against Pilot 1's internal Stage 5 automated verifier and Pilot 1 Final Evaluation Report reveals **high convergence on core architectural strengths and P1 defects**, alongside **important diagnostic differences** where the blinded line-by-line review caught subtle semantic and lexical-split defects that Pilot 1 under-weighted or missed.

### 2.1 High-Confidence Concordance (Confirmed Independently by Both Evaluations)

1. **PPH-3 Zero Gloss Leakage & Dual-Alias Preservation (`100%` Agreement):**
   - Both evaluations confirmed **zero parenthetical glossary definitions or translator notes leaked into story prose** across all `273` paragraphs, and confirmed that Story 05's dual-named landmark (`"the Anvil"` $\rightarrow$ `"অ্যানভিল"`, `"the Cradle"` $\rightarrow$ `"ক্র্যাডল"`) was preserved cleanly across all 4 chunks.
2. **Plot, Scene-Break, Clock-Time & Core Deduction Integrity (`100%` Agreement):**
   - Both evaluations confirmed that all clock times in Story 01 (`9:00`, `8:30`, `9:06`), Story 02 (`7:30`, `7:55`, `8:00`, `8:15`, `8:25`, `8:55`), and Story 03 (`2:56`, `3:02`, `3:03`, `3:11`, `3:15`, `4:00`), as well as Story 02's locked-room string trick (`[P44]`), violet carbon stencil revelation (`[P48]`), and final smudge-test deduction (`[P54]`), survived intact in the final Stage 4 output.
3. **Exact Defect Matches Caught by Both Pilot 1 (Stage 5 / Final Report) and Blinded Review:**

| Story & Paragraph | Defect Description | Pilot 1 Internal Classification | Stage 5 Auto-Verifier | Pilot 1.5 Blinded Review Classification |
| :--- | :--- | :---: | :---: | :---: |
| **`story-02` `[P11]`, `[P41]`** | Over-application of glossary term `"টিম্বার ট্রাস্ট"` (`timber trust`) to `"Sylhet timber lease"` (`[P11]`) and Kamrul's `"timber brokerage"` (`[P41]`), collapsing the distinction between Mansur's trust and Kamrul's brokerage business. | `S02-D02` (`P2`) | **Caught** (`[P11]`, `[P41]`) | **Major #2** (`[P41]`) & **Moderate #1** (`[P11]`) |
| **`story-03` `[P32]`** | Stage 4 corrupted verbatim keyboard-mash string `*]]]]]]77777ggggg*` into `*]]]]]]৪০০ggggg*` by conflating `"77777"` with `"four hundred percent"` zoom. | `S03-D01` (`P1`) | **Caught** (`[P32]`) | **Major #1** (`[P32]`) |
| **`story-03` `[P14–15]` vs. `[P27–28]`** | Mid-story peer register switch between Zoya and Tania (`তুমি` in Stage 4 Window 1 `[P14–15]` vs. `তুই` in Window 2 `[P27–28]`). | `S03-D02` (`P1`) | Missed | **Major #2** (`[P27]`, `[P28]`) |
| **`story-03` `[P10, P15]` vs. `[P28]`** | Recurring plot prop `"colander"` rendered as `"ঝাঝরি"` in `[P10, P15]` (Window 1) but `"চালনিটা"` in `[P28]` (Window 2). | `S03-D03` (`P2`) | Missed | **Moderate #1** (`[P28]`) |
| **`story-04` `[P15]` vs. `[P30, P32]`** | Subordinate *amin* Pranabesh addresses superior *kanungo* Girish Babu as `আপনি` in `[P15]` (Chunk 2) but drifts to `তুমি` (`"তোমার রোল-এ"`, `"তোমার কেরানির"`) in `[P30, P32]` (Chunk 3). | `S04-D01` (`P1`) | Missed | **Major #2** (`[P30]`, `[P32]`) |
| **`story-04` `[P30, P40–42]` vs. `[P44, P48, P53]`** | Buried copper boundary token/disc rendered as `"তামা রঙের"` / `"তামাটে"` (copper-colored) in Chunk 3 (`[P30, P40–42]`) vs. `"তামার"` (made of copper) in Chunk 4 (`[P44, P48, P53]`). | `S04-D02` (`P2`) | **Caught** (`[P30]`, `[P40]`) | **Moderate #1** (`[P30, P40, P41, P42]`) |
| **`story-05` `[P18, P31]`** | Defined kinship `"cousin"` (`Tovan`) translated generically as `"ভাই"` (brother) in `[P18]` and `[P31]`. | `S05-D02` (`P2`) | **Caught** (`[P31]`) | **Major #1** (`[P18]`, `[P31]`) |
| **`story-05` `[P39]`** | Idiom `"bone-dry heat"` mistranslated as `"হাড়-জ্বালানো গরম"` ("bone-burning") instead of `"হাড়-শুকনো"` (utterly dry). | `S05-D03` (`P2`) | **Caught** (`[P39]`) | **Moderate #4** (`[P39]`) |

---

### 2.2 Newly Surfaced High-Value Defects Caught by the Blinded Review (Missed or Under-Weighted in Pilot 1)

The blinded Pilot 1.5 evaluation identified **two Major meaning/measurement errors** and **eight Moderate continuity/stylistic defects** that were not flagged in Pilot 1's defect table:

1. **`story-02` `[P25]` (Major Meaning Error — Document Provenance):**
   - *English:* `"Advocate Mansur dictated the clauses to me at half past seven"`
   - *Bangla:* `"অ্যাডভোকেট মনসুর আমাকে শর্তগুলো লিখে দিয়েছিলেন।"`
   - *Why It Matters:* `"লিখে দিয়েছিলেন"` means Mansur wrote the clauses down himself and handed them to Rehana, whereas `"dictated"` (`"মুখে বলে দিয়েছিলেন"`) means he spoke them aloud for her to type. In a forgery mystery, inventing a non-existent handwritten draft alters the provenance of the central evidence document.
2. **`story-04` `[P02]` (Major Technical Measurement Error — Decimal Fraction vs. Percentage):**
   - *English:* `"Every link measured seven inches and ninety-two hundredths"` (`7.92` inches)
   - *Bangla:* `"প্রতিটি কড়ির মাপ ছিল সাত ইঞ্চি এবং ৯২ শতাংশ"` ("seven inches and 92 percent")
   - *Why It Matters:* `"শতাংশ"` means "percent" (or a unit of land area in Bengal, 1/100th of an acre), not "hundredths of an inch" (`"সাত দশমিক নয় দুই ইঞ্চি"` or `"সাত ইঞ্চি ও এক ইঞ্চির বিরানব্বই শতাংশ"`). Because the entire plot of Story 04 hinges on the exact length of a 100-link Gunter's chain (`66 feet = 792 inches`), corrupting `7.92 inches` into `"সাত ইঞ্চি এবং ৯২ শতাংশ"` is a genuine factual error.
3. **`story-01` `[P55]` (Moderate Motif Continuity Break — `"হিমরাত"` vs. `"ঠান্ডা রাত"`):**
   - *English:* `"more than fifty cold nights had already passed"`
   - *Bangla:* Rendered as `"পঞ্চাশটিরও বেশি ঠান্ডা রাত"` in `[P55]` (Chunk 4), breaking the direct lexical echo of Bishu's note in `[P24]` and `[P25]` (`"সত্তরটা হিমরাত"` / `"cold nights"`).
4. **`story-02` `[P16]` vs. `[P31, P43, P44]` (Moderate Clue-Object Split — `"স্লিপ-বোল্ট"` vs. `"ছিটকিনি"`):**
   - *English:* `"brass slip-bolt"`
   - *Bangla:* Transliterated as `"পিতলের স্লিপ-বোল্টটি"` in `[P16]` (Chunk 2), but translated as `"পিতলের ছিটকিনিটা"` / `"ছিটকিনি"` in `[P31, P43, P44]` (Chunks 2–4).
5. **`story-02` `[P32]` (Moderate Point-of-View Neutrality Shift — `"lingered"` $\rightarrow$ `"লুকিয়ে ছিলেন"`):**
   - *English:* `"lingered downstairs when Baten locked the grille"`
   - *Bangla:* `"তখন তিনি নিচে কোথাও লুকিয়ে ছিলেন"` ("was hiding somewhere downstairs") — over-incriminates `"lingered"` (`"নিচে থেকে গিয়েছিলেন"`).
6. **`story-03` `[P19]` (Moderate Chat-Register Flattening — `"pls"` $\rightarrow$ `"দয়া করে"`):**
   - *English:* `"[Tania 5B - 3:03 PM]: Chacha pls don't poke the awning with the broom!!"`
   - *Bangla:* `"চাচা দয়া করে ঝাড়ু দিয়ে চালের শেড খোঁচাবেন না!!"` — flattens frantic WhatsApp text-speak (`"প্লিজ"`) into formal epistolary Bangla (`"দয়া করে"`).
7. **`story-04` `[P01, P22]` vs. `[P15, P24, P36]` (Moderate Object Split — `"তক্তপোষ"` vs. `"টেবিল"`):**
   - *English:* `"the plank table"` / `"the table"`
   - *Bangla:* Rendered as `"তক্তপোষ"` (a low wooden bed/platform) in `[P01]` (Chunk 1) and `[P22]` (Chunk 2), but as `"টেবিল"` in `[P15, P24, P36]` (Chunks 2–3).
8. **`story-04` `[P02]` (Moderate English Calque — `"temper"` $\rightarrow$ `"মেজাজ"`):**
   - *English:* `"knew the weight and temper of a hundred-link Gunter's chain"`
   - *Bangla:* `"ওজন ও মেজাজ ততটাই জানতেন"` — translates metallurgical `"temper"` (`"ধাতুর গুণ বা কাঠিন্য"`) literally as human mood (`"মেজাজ"`).
9. **`story-05` `[P20]` vs. `[P41, P47, P49]` (Moderate Object & Material Split — `"hemp"` $\rightarrow$ `"পাটশন"` vs. `"পাট"`):**
   - *English:* `"hemp ropes"` / `"hemp fibres"` / `"hemp tie-line"`
   - *Bangla:* Rendered as `"পাটশনের দড়ি"` in `[P20]` (Chunk 2), but as `"পাটের দড়ি"` / `"পাটের বাঁধন"` (jute, a different fiber from hemp `"শণ"`) in `[P41, P47, P49]` (Chunks 3–4).
10. **`story-05` `[P34]` (Moderate Stage 3/4 Hesitation Artifact — `"ক্যানভাস বা ক্যানভাসের ঝাঁপ"`):**
    - *English:* `"a handcart of folded canvas shutters"`
    - *Bangla:* `"ক্যানভাস বা ক্যানভাসের ঝাঁপ বোঝাই একটা হাতগাড়ি"` — leaves an inline self-correction (`"ক্যানভাস বা ক্যানভাসের ঝাঁপ"`) and omits `"folded"` (`"ভাঁজ করা"`).
11. **`story-05` `[P13, P25]` vs. `[P40, P47]` (Moderate Group-Term Split — `"পর্বতারোহী"` vs. `"পাহাড়ে চড়া"`):**
    - *English:* `"climber's"` / `"climbers"`
    - *Bangla:* Rendered as `"পর্বতারোহী"` in `[P13, P25]` (Chunks 1–2) but as `"পাহাড়ে চড়া"` in `[P40, P47]` (Chunks 3–4).

---

### 2.3 Defects Caught in Pilot 1 That Were Missed by the Blinded Review

Conversely, two notable lexical defects identified during Pilot 1's internal inspection and Stage 5 verification were overlooked in the Pilot 1.5 blinded review:

1. **`story-02` `[P10]` (`S02-D01` — Homophone Mistranslation of `"cuff"` as `"কফিতে"`):**
   - *English:* `"with ink stains on the cuff of his mackintosh"`
   - *Bangla:* `"ম্যাকিন্টশের কফিতে কালির দাগ ছিল"` (`"কফিতে"` = in the coffee, instead of `"হাতার কাফে"` = on the cuff). Caught by Stage 5 `[P10]` and logged as `P1` in Pilot 1; missed in the blinded review of Story 02.
2. **`story-05` `[P07, P11, P38]` (`S05-D01` — Polysemous Craft Term `"founder"` Translated as `"প্রতিষ্ঠাতা"`):**
   - *English:* `"the old founder's eyes"` / `"among the glass-founders"` / `"that the founders called the Anvil"`
   - *Bangla:* Translated in its institutional sense as `"প্রতিষ্ঠাতা কারিগরের"` / `"কাঁচ-প্রতিষ্ঠাতাদের"` / `"প্রতিষ্ঠাতা সদস্যরা"` instead of glass-caster/smelter (`"ঢালাই-কারিগর"` / `"কাঁচ-ঢালাইকর"`). Logged as `P2` in Pilot 1; missed in the blinded review of Story 05.

---

## 3. Reconciliation of Human Editing Effort & Readiness Verdicts

| Metric | Pilot 1 Internal Assessment (Argon) | Pilot 1.5 Blinded Assessment (Muse) | Reconciled Synthesis |
| :--- | :--- | :--- | :--- |
| **Overall Quality & Fluency** | `92.4 / 100` (`4.3 / 5` editing effort score) | `3.93 / 5` mean across 9 dimensions (`4.20 / 5` on naturalness, voice, nuance, and standalone readability) | Both agree that **prose fluency, voice, emotional subtext, and standalone Bangla readability are consistently high (`4.2 / 5`)** across all five genres. |
| **Weakest Dimensions** | Dialogue Honorific Continuity (`88%`) & Stage 4 Literal String Preservation (`91.3%`) | Semantic Fidelity (`3.20 / 5`) & Terminology/Object Consistency (`3.20 / 5`) | Blinded review rightly penalized **Terminology Consistency** and **Semantic Fidelity** more strictly (`3 / 5` on Stories 02–05) whenever a recurring everyday prop (`colander`, `slip-bolt`, `plank table`, `hemp rope`, `climbers`) split across chunks or a concrete detail (`77777`, `7.92 in`, `dictated`, `brokerage`, `cousin`) shifted. |
| **Estimated Human Editing Time** | `~10–12 min/story` (`~50–60 min` total across `25` paragraphs) | `~15–25 min` (S01), `~20–30 min` (S03), `~35–45 min` (S05), `~45–60 min` (S02, S04) — **`~3.0 hours` total** | Pilot 1's `10–12 min/story` estimate accounted only for mechanically patching the 25 cited lines; the blinded review's **`20–60 min/story` estimate is more realistic for a human literary editor**, who must read all 53–59 paragraphs side-by-side against the English source to verify measurements, registers, and recurring props. |
| **Publication Readiness Verdict** | **Conditional Go (Publication-Assisted Release Ready)** | **3 Stories Light Line-Editing (`S01, S03, S05`); 2 Stories Moderate Substantive Revision (`S02, S04`); 0 Re-Translations** | **Convergent Operational Conclusion:** GolpoTranslate produces a strong literary draft that never requires re-translation, but **cannot be published unsupervised** without a human verification pass focused on (1) concrete numbers/measurements, (2) cross-chunk speaker-pair registers, and (3) recurring prop/material nouns. |

---

## 4. Prioritized Post-Pilot Hardening 4 (PPH-4) Engineering Roadmap (Derived from Combined Findings — Not Yet Implemented)

When authorized to proceed to **PPH-4**, the combined evidence from Pilot 1 and Pilot 1.5 points to five high-leverage, surgical improvements:

1. **PPH-4.1 — Stage 4 Literal Token, Measurement & Digit-Sequence Guardrail:**
   - **Defect Target:** `Story 03 [P32]` (`*]]]]]]77777ggggg*` $\rightarrow$ `*]]]]]]৪০০ggggg*`) and `Story 04 [P02]` (`"seven inches and ninety-two hundredths"` $\rightarrow$ `"সাত ইঞ্চি এবং ৯২ শতাংশ"`).
   - **Mechanism:** Add an explicit rule in Stage 3 and Stage 4 prompts (plus a deterministic post-Stage-4 check) forbidding the alteration of verbatim ASCII/keyboard-mash strings and prohibiting `"শতাংশ"` (percent) when translating fractional English measurements (`hundredths of an inch`).
2. **PPH-4.2 — Cross-Chunk & Cross-Window Everyday Prop / Recurring Object Lock (`Stage 1` $\rightarrow$ `Stage 3` $\rightarrow$ `Stage 4`):**
   - **Defect Target:** Everyday plot props that were not extracted into Stage 1's worldbuilding glossary drifted across chunks or Stage 4 windows: `"colander"` (`ঝাঝরি` vs. `চালনি` in S03), `"slip-bolt"` (`স্লিপ-বোল্ট` vs. `ছিটকিনি` in S02), `"plank table"` (`তক্তপোষ` vs. `টেবিল` in S04), `"copper token/disc"` (`তামা রঙের/তামাটে` vs. `তামার` in S04), `"hemp rope"` (`পাটশনের দড়ি` vs. `পাটের দড়ি` in S05), `"climbers"` (`পর্বতারোহী` vs. `পাহাড়ে চড়া` in S05), and motif phrase `"cold nights"` (`হিমরাত` vs. `ঠান্ডা রাত` in S01).
   - **Mechanism:**
     - Expand Stage 1 `extractedTerminology` instructions to include **recurring physical props, clue objects, materials (`copper`, `hemp`), and motif phrases (`cold nights`)**, not just proper nouns and invented terms.
     - Pass a compact **Window Continuity Carry-Forward Summary** (or 2-paragraph trailing overlap) between consecutive 20-paragraph windows in `runLiteraryEditingPass` (Stage 4) so Window 2 preserves Window 1's lexical and pronoun choices.
3. **PPH-4.3 — Speaker-Pair Address Register & Kinship Precision Enforcement (`Stage 1` $\rightarrow$ `Stage 3` $\rightarrow$ `Stage 4`):**
   - **Defect Target:** `Story 03 [P14–15 vs. P27–28]` (Zoya $\leftrightarrow$ Tania `তুমি` vs. `তুই`), `Story 04 [P15 vs. P30, P32]` (Pranabesh $\rightarrow$ Girish Babu `আপনি` vs. `তোমার`), and `Story 05 [P18, P31]` (`"cousin"` rendered generically as `"ভাই"`).
   - **Mechanism:** Require Stage 3 and Stage 4 to enforce a strict **single second-person pronoun (`আপনি` OR `তুমি` OR `তুই`) per directed `(Speaker -> Addressee)` pair** across all chunks and windows unless an explicit narrative register shift occurs in the English text (like Girish Babu's narrated drop to `তুই` in Story 04 `[P20]`), and require explicit kinship disambiguation for `"cousin"` when family structure is part of the story.
4. **PPH-4.4 — Compound-Noun Headword Boundary Rule in Glossary Application:**
   - **Defect Target:** `Story 02 [P11, P41]` (`"Sylhet timber lease"` and `"timber brokerage"` overridden by glossary entry `"timber trust" -> "টিম্বার ট্রাস্ট"`).
   - **Mechanism:** Instruct Stage 3 and Stage 4 that a glossary entry for a compound noun (`"timber trust"`) applies **only when the full headword matches**, and must never overwrite distinct legal/commercial headwords sharing the same modifier (`"timber lease"`, `"timber brokerage"`).
5. **PPH-4.5 — Stage 4 Inline Hesitation-Artifact (`"X বা Y"`) & Homophone Cleanup:**
   - **Defect Target:** `Story 05 [P34]` (`"ক্যানভাস বা ক্যানভাসের ঝাঁপ"`), `Story 02 [P10]` (`"ম্যাকিন্টশের কফিতে"` for `"cuff"` vs. `"কাফে"`), and `Story 02 [P38]` (`"পকেট-ছাকু"` typo for `"পকেট-চাকু"`).
   - **Mechanism:** Add an explicit check in Stage 4 (`runLiteraryEditingPass`) to strip translator hesitation doublets (`"X বা Y"` where only one noun exists in English) and verify transliterated clothing/tool terms against the English source noun.
