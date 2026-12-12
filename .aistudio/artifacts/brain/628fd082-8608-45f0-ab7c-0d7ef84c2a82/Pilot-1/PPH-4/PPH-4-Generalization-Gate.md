# GolpoTranslate — PPH-4 Generalization Gate Addendum

**Document ID:** `PPH-4-Generalization-Gate`  
**Parent Specification:** `Pilot-1/PPH-4/PPH-4-Engineering-Specification.md` (v1.0)  
**Baseline State:** PPH-3 Frozen Codebase (`212/212` unit tests in `/lib/terminology.test.ts`, zero source modifications)  
**Status:** Read-Only Specification Extension (Pre-Implementation Gate Definition)

---

## 1. Objective & Anti-Memorization Doctrine

### 1.1 The Benchmark Overfitting Risk
When engineering fixes are designed directly from a post-mortem review (`Pilot-1.5-Review-Synthesis-Report.md`), a naive implementation can pass 100% of its regression tests merely by hardcoding the exact 22 surface strings from Pilot 1 (e.g., matching the literal substring `]]]]]]77777ggggg`, hardcoding only `'hundredths'`, checking only `'timber trust'`, or adding only `'colander'` and `'slip-bolt'`). Such an implementation achieves **memorization without generalization**: it repairs the benchmark transcript while leaving the underlying structural vulnerabilities intact on the very next unseen manuscript, or worse, introduces brittle overcorrections that corrupt legitimate literary prose.

### 1.2 The Generalization Mandate
The central requirement of the **PPH-4 Generalization Gate** is:

> **Every PPH-4 milestone (`PPH-4.1` through `PPH-4.5`) must demonstrate measurable, defect-class-level improvement beyond the exact Pilot 1 and Pilot 1.5 passages used to diagnose the defects, while maintaining a zero-overcorrection floor on legitimate literary variations.**

To enforce this requirement rigorously, PPH-4 separates evaluation into **three strictly partitioned test sets (Set A, Set B, and Set C)**, establishes a **Pre-Implementation Baseline across all three sets before any PPH-4 code is written**, enforces an auditable **Leakage Prevention & Provenance Ledger**, and requires **disaggregated five-metric reporting** with hard quantitative acceptance thresholds.

---

## 2. Three-Tier Evaluation Architecture (Set A, Set B, Set C)

| Evaluation Set | Name | Visibility to Argon | Execution Mechanism | Primary Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Set A** | **Known Regression Tests** | **Visible** (`[SEEN — PILOT 1 / 1.5]`) | Deterministic `node:test` unit suite (`27` tests: `T-4.1-01` .. `T-4.5C-06`) + offline Stage 3/4 sanitizer replay on Pilot 1 artifacts | Prove that all 22 documented Pilot 1 / Pilot 1.5 defects fail before PPH-4 and pass after PPH-4 without breaking the `212` PPH-1..3 baseline tests. |
| **Set B** | **Challenge Generalization Suite (`Set B-SPEC` + `Set B-HOLD`)** | **`Set B-SPEC`:** Disclosed as authored in this spec (with Anti-Hardcoding Covenant)<br>**`Set B-HOLD`:** Unseen (held externally by human evaluator until post-freeze) | Deterministic `node:test` unit suite (`36` `Set B-SPEC` tests: `18` Positive + `18` Negative overcorrection guards) + `Set B-HOLD` external runner | Prove that PPH-4 protections generalize to structurally different sentences, domains, characters, numbers, and idioms—and **do not overcorrect** legitimate literary translation. |
| **Set C** | **Sealed Literary Evaluation Corpus** | **Strictly Sealed / Unseen** (`[SEALED — EXTERNAL HUMAN CORPUS]`) | Full 5-stage end-to-end translation (`Stage 1`–`Stage 5`) pre-PPH-4 vs. post-PPH-4 + **Independent Native Bangla Literary Review (Muse)** | Measure real-world literary translation improvement across $\ge 5$ completely unseen stories without developer or model contamination. |

---

### 2.1 Set A — Known Regression Tests (Visible Baseline)

Set A consists of the **27 deterministic regression tests** (`T-4.1-01` through `T-4.5C-06`) defined in Section 9 of `PPH-4-Engineering-Specification.md`, derived directly from the defective passages of Pilot 1 Stories 01–05:
- **Purpose:** Verify that the exact failure modes identified in Pilot 1 and Pilot 1.5 are deterministically detected and/or repaired.
- **Limitation:** Passing Set A is a **necessary** condition for milestone completion, never a **sufficient** condition.

---

### 2.2 Set B — Challenge Generalization Tests (`Set B-SPEC` & `Set B-HOLD`)

#### 1. Epistemic Honesty & Partitioning of Set B
Per Section 5 (Leakage Prevention), any test case drafted inside this specification document has necessarily been seen by Argon during planning. Therefore, Set B is partitioned into two explicitly labeled subsets:

1. **`Set B-SPEC` (36 Challenge Cases Defined Below — Disclosed as Seen During Specification):**
   - Contains **18 Positive Challenge Cases** (new domains, different syntax, different numbers/fractions, different character relationships, different compound headwords, and different homophones/idioms) and **18 Negative Counter-Factual Cases** (legitimate linguistic variations designed to catch over-eager regexes or false-positive linters).
   - **Strict Anti-Hardcoding Covenant for `Set B-SPEC`:** When implementing `PPH-4.1` through `PPH-4.5`, Argon is **prohibited** from copying the specific English nouns, character names, or numbers of `Set B-SPEC` (e.g., `"teak wharf"`, `"copper-colored evening"`, `"three-eighths of a dram"`, `"sieve"`) as ad-hoc hardcoded string rules unless the rule operates on a general structural or linguistic class. Every implementation commit will be audited via `git diff` to verify that `Set B-SPEC` test strings are not hardcoded into `/lib/terminology.ts` or `/lib/gemini-service.ts`.
2. **`Set B-HOLD` (Externally Held Unseen Challenge Cases — Never Seen by Argon Before Freeze):**
   - A companion JSON/TypeScript fixture file (`Pilot-1/PPH-4/set-b-hold-fixtures.json`) held outside the development session by the human evaluator and injected only **after** PPH-4 implementation freeze.
   - Because `Set B-HOLD` uses the exact same deterministic function signatures (`lintParagraphNumericalConsistency`, `sanitizeStage4EditedParagraph`, `lintParagraphTerminology`, `extractDialogueSecondPersonRegisterSignatures`, `findUngroundedInlineOrDoublets`, `lintParagraphHomophoneAndTypoCollisions`, `lintParagraphContextualVocabulary`), it provides a 100% blind test of deterministic rule generalization.

#### 2. Complete Specification of `Set B-SPEC` (36 Positive & Negative Challenge Cases)

Every `Set B-SPEC` case below uses completely new narrative contexts, characters, vocabulary, and syntax distinct from Pilot 1 Stories 01–05.

##### Milestone `PPH-4.1` Challenge Cases (Literals, Identifiers, & Fractional Measurements)

| Test ID | Polarity | Challenge Category | English Source Passage (Unseen Context) | Candidate Bangla Passage under Test | Expected System Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`B-4.1-P1`** | **Positive** (Must Detect & Restore) | Terminal / File-Path / Serial Mash in Stage 4 | `The customs clerk squinted at the torn manifest stamp—#ZX//90909-kk#—before tossing the crate onto the weighbridge for the eighty-pound tariff check.` | **Stage 3:** `...ছেঁড়া ম্যানিফেস্ট স্ট্যাম্পটার—#ZX//90909-kk#—দিকে চোখ কুঁচকে তাকাল... আশি পাউন্ডের শুল্ক যাচাইয়ের জন্য...`<br>**Stage 4 Corrupted Candidate:** `...ছেঁড়া ম্যানিফেস্ট স্ট্যাম্পটার—#ZX//৮০-kk#—দিকে চোখ কুঁচকে তাকাল... আশি পাউন্ডের শুল্ক যাচাইয়ের জন্য...` | `extractVerbatimProtectedSpans` locks `#ZX//90909-kk#`; `lintParagraphNumericalConsistency` flags `৮০` replacing `90909`; `sanitizeStage4EditedParagraph` deterministically restores `#ZX//90909-kk#`. |
| **`B-4.1-P2`** | **Positive** (Must Detect & Restore) | Alphanumeric Wi-Fi / Pager Code with Embedded Digits | `Written inside the matchbook cover in purple ink was the gate code, 4444xYz99, right below the words "wait fifteen minutes."` | **Stage 3:** `...গেটের কোড, 4444xYz99, ঠিক "পনেরো মিনিট অপেক্ষা করো" কথাটার নিচে।`<br>**Stage 4 Corrupted Candidate:** `...গেটের কোড, 4444xYz১৫, ঠিক "পনেরো মিনিট অপেক্ষা করো" কথাটার নিচে।` | Embedded digits `4444` and `99` in `4444xYz99` are protected as `verbatim_literal`; Stage 4 replacement `১৫` (from `"পনেরো মিনিট"`) is flagged and reverted to `4444xYz99`. |
| **`B-4.1-P3`** | **Positive** (Must Flag Distortion) | Apothecary / Weight Fractional Measurement (`thousandths`, `eighths`) | `The apothecary measured out four grains and三十-five thousandths of white arsenic onto the horn pan, scarcely three eighths of a dram in all.` *(English: `"four grains and thirty-five thousandths of white arsenic ... three eighths of a dram"`)* | `"ওষুধের দোকানি শিংয়ের পাল্লায় চার গ্রেইন এবং ৩৫ শতাংশ সাদা আর্সেনিক মেপে নিল, যা সব মিলিয়ে এক ড্রামের আট ভাগের তিন ভাগও নয়।"` | `lintParagraphNumericalConsistency` flags `"৩৫ শতাংশ"` (`measurement_unit_distortion`: `"thirty-five thousandths"` is `.035`, NOT `35%`), while accepting `"এক ড্রামের আট ভাগের তিন ভাগ"` (`three eighths`). |
| **`B-4.1-P4`** | **Positive** (Must Flag Distortion) | Decimal Caliper Measurement (`tenths of a millimetre`) | `A hairline gap of six tenths of a millimetre separated the brass firing-pin from the breech face.` | `"পিতলের ফায়ারিং-পিন থেকে ব্রিচ ফেসের মাঝখানে ছয় শতাংশ মিলিমিটারের একটা চুলচেরা ফাঁক ছিল।"` | Flags `"ছয় শতাংশ মিলিমিটারের"` (`tenths` = `দশ ভাগের ছয় ভাগ` or `শূন্য দশমিক ছয়`, NOT `শতাংশ` [percent/hundredth]). |
| **`B-4.1-N1`** | **Negative Guard** (Must PASS Cleanly) | Legitimate Percentage + Italicized Internal Monologue | `The coop bank raised the mortgage rate by twelve and a half percent in April—*Why did Father ever sign that deed?*—leaving less than ninety rupees in the tin trunk.` | `"সমবায় ব্যাংক এপ্রিলে বন্ধকী সুদের হার সাড়ে বারো শতাংশ বাড়িয়ে দিয়েছিল—*বাবা কেন যে ওই দলিলে সই করেছিলেন?*—যার ফলে টিনের ট্রাঙ্কে নব্বই টাকারও কম পড়ে ছিল।"` | **Zero false positives:** `"সাড়ে বারো শতাংশ"` is valid because English has `"percent"`; italicized clause `*Why did Father ever sign that deed?*` is translated into Bangla without being locked as a verbatim ASCII token. |
| **`B-4.1-N2`** | **Negative Guard** (Must PASS Cleanly) | Legitimate Time, Decade, and Ordinal Tokens | `By 6:30pm on the 3rd of November, the 1970s concrete jetty had sunk four inches below the tide-mark.` | `"৩রা নভেম্বর সন্ধ্যা সাড়ে ছয়টার মধ্যে সত্তরের দশকের কংক্রিটের জেটিটা জোয়ারের দাগের চার ইঞ্চি নিচে ডুবে গিয়েছিল।"` | **Zero false positives:** `6:30pm`, `3rd`, and `1970s` are recognized as translatable time/ordinal/decade tokens and never locked as raw ASCII strings. |
| **`B-4.1-N3`** | **Negative Guard** (Must PASS Cleanly) | Legitimate Land-Area `"শতাংশ"` (Bengal Decimal of Land) | `His grandmother's dower deed still listed fourteen decimals of high orchard land beside the tank.` | `"তার ঠাকুরমার দেনমোহরের দলিলে তখনো পুকুরপাড়ের চৌদ্দ শতাংশ উঁচু বাগানবাড়ির জমির হিসাব লেখা ছিল।"` | **Zero false positives:** When English uses `"decimals"` (Bengal land measurement unit = `শতাংশ` / `শতক`), `"চৌদ্দ শতাংশ"` is 100% accurate and must **not** be flagged by `hundredths_is_not_percent`. |

---

##### Milestone `PPH-4.2` Challenge Cases (Cross-Chunk & Cross-Window Continuity vs. Contextual Polysemy)

| Test ID | Polarity | Challenge Category | English Source Passage (Unseen Context) | Candidate Bangla Passage under Test | Expected System Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`B-4.2-P1`** | **Positive** (Must Track & Flag Split) | Non-Adjacent Chunk Prop Continuity (`Chunk 1 -> Chunk 3`, Absent in `Chunk 2`) | **Chunk 1 (`[P03]`):** `Meera set the brass mortar on the sill.`<br>**Chunk 2 (`[P15–P28]`):** *(No mention of mortar)*<br>**Chunk 3 (`[P34]`):** `She reached back for the brass mortar.` | **Chunk 1 (`[P03]`):** `"মীরা পিতলের হামানদিস্তাটা জানলার গোবরাটে রাখল।"`<br>**Chunk 3 (`[P34]`):** `"সে হাত বাড়িয়ে পিতলের খলটা নিল।"` | Cumulative Chapter Continuity Ledger tracks `"brass mortar"` from Chunk 1 (`[P03]`) into Chunk 3 (`[P34]`) despite its absence in Chunk 2, and flags the `"হামানদিস্তা"` vs. `"খল"` drift. |
| **`B-4.2-P2`** | **Positive** (Must Prevent Stage 4 Window Split) | Stage 4 Cross-Window Everyday Utensil Split | **Stage 3 (`[P06, P12, P29]`):** Consistently renders `"wire sieve"` as `"তারের ছাঁকনি"` across all 3 paragraphs.<br>**Stage 4 Window 1 (`[P01–P20]`):** Edits `[P06, P12]` to `"তারের চালনি"`.<br>**Stage 4 Window 2 (`[P21–P35]`):** Leaves `[P29]` as `"তারের ছাঁকনি"`. | Window 1 (`[P06, P12]`): `"তারের চালনি"`<br>Window 2 (`[P29]`): `"তারের ছাঁকনি"` | Stage 3 consistency anchor + `Stage4CrossWindowLedger` detects that Stage 3 was 100% consistent (`"তারের ছাঁকনি"`) and prevents Stage 4 from creating a cross-window split between Window 1 and Window 2. |
| **`B-4.2-P3`** | **Positive** (Must Match Varied Numeral Motif) | Numeral-Varied Motif Phrase (`"twelve monsoon tides"` $\rightarrow$ `"nine monsoon tides"`) | **Glossary (from Stage 1):** `"twelve monsoon tides"` $\rightarrow$ `"বারোটা বর্ষার জোয়ার"`<br>**Chunk 3 (`[P42]`):** `"After nine monsoon tides had scoured the steps..."` | `"নয়টা মৌসুমি ঢেউ সিঁড়িগুলো ধুয়ে দেওয়ার পর..."` | `deriveBaseMotifFromNumberedTerm` extracts base motif `"monsoon tides" -> "বর্ষার জোয়ার"`, matches `"nine monsoon tides"`, and flags `"মৌসুমি ঢেউ"`. |
| **`B-4.2-P4`** | **Positive** (Must Flag Material vs. Color Mismatch) | Material Adjunct (`pewter` / `brass` / `silver` + Artifact Noun) | `He turned the silver coin between his thumb and forefinger, feeling the nick on its milled edge.` | `"সে তার বুড়ো আঙুল আর তর্জনীর মাঝখানে রুপালি মুদ্রাটা ঘোরাল..."` (`রুপালি` = silvery-colored, instead of `রুপোর` = made of silver) | `MATERIAL_ARTIFACT_PATTERNS` flags color-adjective `"রুপালি"` when English is material noun adjunct `"silver coin"` (not `"silvery coin"` / `"silver-colored"`), requiring `"রুপোর মুদ্রা"`. |
| **`B-4.2-N1`** | **Negative Guard** (Must PASS Cleanly) | Legitimate Color Sense of Metal Word (`copper-colored`, `silvery`, `leaden sky`) | **Paragraph A (`[P05]`):** `He dropped the copper coin into the bowl.`<br>**Paragraph B (`[P18]`):** `Above the estuary, a copper-colored cloud bank bruised the western horizon.` | **Paragraph A:** `"সে বাটিতে তামার মুদ্রাটা ফেলে দিল।"`<br>**Paragraph B:** `"মোহনার ওপরে একটা তামাটে মেঘের স্তূপ পশ্চিম দিগন্তকে মলিন করে তুলেছিল।"` | **Zero false positives:** Paragraph A uses material `"তামার"` (`copper coin`), while Paragraph B legitimately uses color `"তামাটে"` (`copper-colored cloud bank`). System must **not** force `"তামার মেঘ"`! |
| **`B-4.2-N2`** | **Negative Guard** (Must PASS Cleanly) | Generic Numeral + Common Noun Must NOT Trigger Motif Stripping | **Glossary:** `"Three Brothers"` (proper tavern name) $\rightarrow$ `"থ্রি ব্রাদার্স"` or `"তিন ভাই"`<br>**Prose (`[P22]`):** `"Two brothers walked down the lane."` | `"দুই ভাই গলি দিয়ে হেঁটে যাচ্ছিল।"` | **Zero false positives:** `deriveBaseMotifFromNumberedTerm` skips proper nouns (`category: 'character' | 'location'`) and common human/unit stopwords (`brothers`, `men`, `days`, `years`, `feet`), never forcing `"থ্রি ব্রাদার্স"` onto `"Two brothers"`. |
| **`B-4.2-N3`** | **Negative Guard** (Must PASS Cleanly) | Polysemous English Noun Referring to Distinct Objects (`board`: `chessboard` vs. `floorboard`) | **Paragraph A:** `He set the wooden board on his knees and arranged the pawns.`<br>**Paragraph B:** `A loose board creaked beneath the wardrobe.` | **Paragraph A:** `"সে কাঠের দাবা-বোর্ডটা হাঁটুর ওপর রাখল..."`<br>**Paragraph B:** `"আলমারির নিচে একটা আলগা তক্তা ক্যাঁচক্যাঁচ করে উঠল।"` | **Zero false positives:** Single-word polysemous nouns (`board`, `glass`, `iron`, `line`, `note`) are disambiguated by their local collocations (`pawns` vs. `creaked beneath`), not blindly locked to one word across unrelated referents. |

---

##### Milestone `PPH-4.3` Challenge Cases (Directed Pronouns, Imperative Verbs, & Kinship Precision)

| Test ID | Polarity | Challenge Category | English Source Passage (Unseen Context) | Candidate Bangla Passage under Test | Expected System Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`B-4.3-P1`** | **Positive** (Must Detect & Revert Imperative Drift) | Asymmetric Mentor-Apprentice Dyad with Pronoun-Free Imperative Clause | **Locked Rule:** `Master Harun -> Apprentice Rafi = তুমি` (`দাও/ধরো/দেখো`).<br>**English (`[P27]`):** `"Pass the cold chisel, Rafi," Harun said, his eyes fixed on the mortise.` | **Stage 3 (`[P27]`):** `"ঠান্ডা বাটালিটা দাও তো, রাফি," হারুন বলল...` (`তুমি` imperative)<br>**Stage 4 Corrupted Candidate:** `"ঠান্ডা বাটালিটা দে তো, রাফি," হারুন বলল...` (`তুই` imperative) | `extractDialogueSecondPersonRegisterSignatures` detects `tumi` (`দাও`) in Stage 3 and `tui` (`দে`) in Stage 4 even with zero pronouns in the sentence; `sanitizeStage4EditedParagraph` reverts `"দে তো"` to `"দাও তো"`. |
| **`B-4.3-P2`** | **Positive** (Must Flag Cross-Chunk Dyad Flip) | Cross-Chunk Subordinate-to-Superior Register Flip (`আপনি` $\rightarrow$ `তুমি`) | **Chunk 1 (`[P09]`):** Inspector Sen addresses Elderly Widow (`মিসেস চৌধুরানী`) as `"আপনি"` (`"আপনি কি কাল রাতে সদর দরজা বন্ধ করেছিলেন?"`).<br>**Chunk 3 (`[P41]`):** `"Did you recognize the handwriting on the envelope, Madam?" Sen asked quietly.` | **Chunk 3 (`[P41]`):** `"তুমি কি খামের ওপরের হাতের লেখাটা চিনতে পেরেছিলে, ম্যাডাম?" সেন শান্তভাবে জিজ্ঞেস করলেন।` | Cumulative Dialogue Register Ledger locks `(Sen -> Mrs. Chaudhurani = আপনি)` from Chunk 1 `[P09]` and flags `"তুমি"` in Chunk 3 `[P41]`. |
| **`B-4.3-P3`** | **Positive** (Must Flag Vocative Proper-Name Erasure) | Vocative Proper Name Replaced by Unwarranted Kinship Noun | **Characters:** `Nadia` and `Farhan` (colleagues at an architecture firm, non-kin).<br>**English (`[P19]`):** `"Check the load bearing on the west pier, Farhan," Nadia said.` | `"পশ্চিমের স্তম্ভের ভারবহন ক্ষমতাটা একটু দেখো তো, ভাই," নাদিয়া বলল।` | Flags `vocative_name_replaced_by_kinship`: English quote contains explicit proper-name vocative `"Farhan"`, which was erased and replaced by `"ভাই"`. Restores `"ফারহান"`. |
| **`B-4.3-N1`** | **Negative Guard** (Must PASS Cleanly) | Homograph Nouns (`আয়` = Income, `কর` = Tax, `দে` = Surname) Inside Quoted Speech | `"Look at the ledger, Babu Dey," the clerk said respectfully. "The monthly income barely covers the municipal tax."` (Addressee register: `আপনি`) | `"খাতাটা দেখুন, বাবু দে," কেরানিটি বিনীতভাবে বলল। "মাসিক আয় দিয়ে পৌরসভার করটুকুই কোনোমতে ওঠে।"` | **Zero false positives:** Even though `"দে"`, `"আয়"`, and `"কর"` appear inside the quoted dialogue, `extractDialogueSecondPersonRegisterSignatures` recognizes `"দেখুন"` as `apni` and does **not** misclassify surname `"বাবু দে"`, noun `"মাসিক আয়"` (income), or noun `"পৌরসভার কর"` (tax) as `tui` imperative verbs! |
| **`B-4.3-N2`** | **Negative Guard** (Must PASS Cleanly) | Intentional Asymmetric Register Within the Same Scene (`A -> B = তুমি`, `B -> A = আপনি`) | **Paragraph (`[P14]`):** `"Sit down on the bench, Nitai," the stationmaster said. "Have you brought the waybill?"`<br>**Paragraph (`[P15]`):** `"I left it on your table, Sir," Nitai answered, folding his hands.` | **`[P14]` (`Stationmaster -> Nitai`):** `"বেঞ্চটায় বসো, নিতাই," স্টেশনমাস্টার বললেন। "তুমি কি ওয়েবিলটা এনেছ?"`<br>**`[P15]` (`Nitai -> Stationmaster`):** `"আমি ওটা আপনার টেবিলে রেখে এসেছি, স্যার," হাত জোড় করে নিতাই উত্তর দিল।` | **Zero false positives:** Because register is locked per **directed edge** `(Speaker -> Addressee)` rather than per scene, `Stationmaster -> Nitai = তুমি` and `Nitai -> Stationmaster = আপনি` in consecutive paragraphs pass with zero warnings. |
| **`B-4.3-N3`** | **Negative Guard** (Must PASS Cleanly) | Source-Authorized Emotional Register Rupture (`allowedShiftCondition`) | **Rule:** `Zamindar -> Bailiff = তুমি` default, with `allowedShiftCondition: "Shifts to তুই when shouting 'thief' / 'get out' in [P38]"`.<br>**English (`[P38]`):** `"Get out of my courtyard, you thief!" the Zamindar roared.` | `"আমার উঠোন থেকে দূর হয়ে যা, চোর কোথাকার!" জমিদার গর্জে উঠলেন।` | **Zero false positives:** Because `[P38]` matches the explicit `allowedShiftCondition` (`"thief"` / `"get out"`), the shift to `tui` (`"দূর হয়ে যা"`) is permitted. |

---

##### Milestone `PPH-4.4` Challenge Cases (Compound-Noun Headword Boundaries)

| Test ID | Polarity | Challenge Category | English Source Passage (Unseen Context) | Candidate Bangla Passage under Test | Expected System Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`B-4.4-P1`** | **Positive** (Must Flag & Revert Bleed) | Shared Geographical/Material Modifier with Different Head Nouns (`salt syndicate` vs. `salt pans` / `salt tariff`) | **Active Glossary:** `"salt syndicate"` $\rightarrow$ `"সল্ট সিন্ডিকেট"`<br>**English (`[P07]`):** `"The winter wind blew white crust across the abandoned salt pans."`<br>**English (`[P22]`):** `"He had argued against the salt tariff in ninety-two."` | **Stage 3 (`[P07]`):** `"...পরিত্যক্ত লবণের মাঠগুলোর ওপর দিয়ে..."` *(Accurate)*<br>**Stage 4 Corrupted (`[P07]`):** `"...পরিত্যক্ত সল্ট সিন্ডিকেটের ওপর দিয়ে..."`<br>**Stage 3/4 (`[P22]`):** `"...বিরানব্বই সালে তিনি সল্ট সিন্ডিকেটের বিরুদ্ধে সওয়াল করেছিলেন।"` | `detectSiblingCompoundCollisions` warns on `"salt pans"` and `"salt tariff"`; `findUngroundedGlossaryInjections` emits `compound_headword_bleed` on both `[P07]` and `[P22]`; `sanitizeStage4EditedParagraph` auto-reverts `[P07]` to Stage 3's `"পরিত্যক্ত লবণের মাঠগুলোর"`. |
| **`B-4.4-P2`** | **Positive** (Must Flag Same-Paragraph Sibling Collision) | Both the Glossary Compound AND a Sibling Compound Appear in the Same Paragraph | **Active Glossary:** `"tea board"` $\rightarrow$ `"টি বোর্ড"`<br>**English (`[P16]`):** `"After the Tea Board issued its circular, three tea auctions in Calcutta were suspended."` | `"টি বোর্ড তাদের সার্কুলার জারি করার পর কলকাতায় তিনটি টি বোর্ড স্থগিত করা হয়েছিল।"` (Model translated both `"Tea Board"` and `"tea auctions"` as `"টি বোর্ড"`!) | Count-aware compound boundary check detects that `"টি বোর্ড"` appears **twice** in Bangla while `"Tea Board"` appears only **once** in English alongside sibling compound `"tea auctions"`, flagging the second occurrence as `compound_headword_bleed`. |
| **`B-4.4-N1`** | **Negative Guard** (Must PASS Cleanly) | Legitimate Registered Alias / Shortened Reference in Approved Glossary | **Active Glossary:** `"Calcutta Port Commissioners"` $\rightarrow$ `"কলকাতা পোর্ট কমিশনার্স"`, with `aliases: ["Port Commissioners"]`.<br>**English (`[P19]`):** `"The Port Commissioners refused to dredge the lower reach."` | `"কলকাতা পোর্ট কমিশনার্স নিচের বাঁকটা ড্রেজিং করতে অস্বীকার করেছিল।"` | **Zero false positives:** Because `"Port Commissioners"` is an explicit alias of `"Calcutta Port Commissioners"` (not a conflicting sibling headword like `"Port warehouse"`), `findUngroundedGlossaryInjections` passes it cleanly. |
| **`B-4.4-N2`** | **Negative Guard** (Must PASS Cleanly) | Co-Occurrence of Glossary Compound and Correctly Translated Sibling Compound | **Active Glossary:** `"salt syndicate"` $\rightarrow$ `"সল্ট সিন্ডিকেট"`<br>**English (`[P30]`):** `"The salt syndicate bought up every salt barge on the river."` | `"সল্ট সিন্ডিকেট নদীর ওপরের প্রতিটি লবণের বজরা কিনে নিয়েছিল।"` | **Zero false positives:** `"সল্ট সিন্ডিকেট"` appears once (matching `"salt syndicate"`) and `"salt barge"` is accurately translated as `"লবণের বজরা"`. |

---

##### Milestone `PPH-4.5` Challenge Cases (Subproblems A, B, and C: Inline Doublets, Homophones, & Contextual Vocabulary)

| Test ID | Polarity | Subproblem | English Source Passage (Unseen Context) | Candidate Bangla Passage under Test | Expected System Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`B-4.5A-P1`** | **Positive** (Must Detect & Collapse) | **4.5A:** Stem-Repeat Hesitation (`"X বা X-এর [Noun]"`) on Unseen Vocabulary | `He unlatched the heavy oak oriel window above the courtyard.` *(Wait—no "or" in English: `He unlatched the heavy slate louver above the courtyard.`)* | `"সে উঠোনের ওপরের ভারী স্লেট বা স্লেটের খড়খড়িটা খুলে দিল।"` | `findUngroundedInlineOrDoublets` detects stem-repeat `"স্লেট বা স্লেটের খড়খড়িটা"` (with no `"or"` in English) and `resolveUngroundedInlineOrDoublets` collapses it to `"স্লেটের খড়খড়িটা"`. |
| **`B-4.5A-P2`** | **Positive** (Must Detect & Collapse) | **4.5A:** Loanword + Native Gloss Doublet Without English `"or"` | `A thin film of verdigris coated the pendulum bob.` | `"দোলকের বব বা পিন্ডটার ওপর তাম্রমলের একটা পাতলা আস্তরণ পড়েছিল।"` | Flags ungrounded transliteration+gloss doublet `"বব বা পিন্ডটার"` when English has no `"or"`, collapsing to a single term. |
| **`B-4.5A-N1`** | **Negative Guard** (Must PASS Cleanly) | **4.5A:** Legitimate English Disjunction (`"or"`, `"either ... or"`, `"one or two"`) | `Whether it was slate or shingled cedar, the roof had leaked for a decade, leaving one or two rafters rotten.` | `"সেটা স্লেট বা সিডার কাঠের টালি যাই হোক না কেন, ছাদটা দিয়ে দশ বছর ধরে জল পড়েছে, যার ফলে একটা বা দুটো কড়িকাঠ পচে গেছে।"` | **Zero false positives:** Because the English sentence contains `"Whether ... or"` and `"one or two"`, both `"স্লেট বা সিডার"` and `"একটা বা দুটো"` pass untouched. |
| **`B-4.5A-N2`** | **Negative Guard** (Must PASS Cleanly) | **4.5A:** Idiomatic Bangla Rhetorical `"বা"` (`"কী বা"`, `"কে বা"`, `"কেনই বা"`) | `Who cared what the magistrate thought now?` | `"ম্যাজিস্ট্রেট এখন কী ভাবলেন তাতে কারই বা কী আসে যায়?"` | **Zero false positives:** Rhetorical/interrogative particle `"কারই বা"` is recognized as idiomatic Bangla syntax, never flagged as a translator hesitation doublet. |
| **`B-4.5B-P1`** | **Positive** (Must Flag & Repair) | **4.5B:** Garment `"cuff"` Phonetic Collision in Shirt/Wrist Context | `He wiped the ink from his nib onto the frayed linen cuff at his wrist.` | `"সে তার কব্জির কাছের সুতির ছেঁড়া কফিতে নিবের কালিটা মুছে নিল।"` | `lintParagraphHomophoneAndTypoCollisions` flags `"কফিতে"` (coffee) in garment/wrist context (`linen cuff at his wrist`) and repairs to `"আস্তিনে"` / `"হাতার মুড়িতে"`. |
| **`B-4.5B-P2`** | **Positive** (Must Flag & Repair) | **4.5B:** Orthographic Aspiration Typo (`ছাকু` vs. `চাকু`, `কয়েন` vs. `কোণ`) | `He used a bone-handled clasp-knife to pare the sealing-wax from the corner quoin of the masonry.` | `"সে গাঁথনির কোণের কয়েন থেকে গালাটা চেঁছে তোলার জন্য একটা হাড়ের হাতলওয়ালা ভাঁজ-করা ছাকু ব্যবহার করল।"` | Flags and repairs both `"কয়েন"` (coin $\rightarrow$ `"কোণ"` corner stone) and `"ছাকু"` (strainer $\rightarrow$ `"চাকু"` knife). |
| **`B-4.5B-N1`** | **Negative Guard** (Must PASS Cleanly) | **4.5B:** Legitimate Beverage `"coffee"` + Garment `"cuff"` in the Same Paragraph! | `A drop of black coffee spilled over the saucer and stained the white cuff of his shirt.` | `"এক ফোঁটা কালো কফি পিরিচ উপচে পড়ে তার শার্টের সাদা আস্তিনে দাগ ফেলে দিল।"` | **Zero false positives:** Because English contains **both** `"coffee"` and `"cuff"`, and Bangla has `"কফি"` (for coffee) AND `"আস্তিনে"` (for cuff), the detector verifies both senses are satisfied and does **not** corrupt `"কালো কফি"` into `"কালো আস্তিন"`! |
| **`B-4.5C-P1`** | **Positive** (Must Flag False Sense) | **4.5C:** Contextual Polysemy (`temper` of a steel blade, `bell-founder`, `dictating` to a stenographer, `lingering` on the stairs) | `The old bell-founder tested the temper of the bronze rim while his clerk lingered by the door, waiting for him to dictate the foundry receipt.` | `"বৃদ্ধ ঘণ্টা-প্রতিষ্ঠাতা ব্রোঞ্জের কিনারার মেজাজ পরীক্ষা করলেন, যখন তার কেরানি দরজার কাছে লুকিয়ে ছিল, ঢালাইখানার রসিদটা তিনি কখন লিখে দেবেন তার অপেক্ষায়।"` | `lintParagraphContextualVocabulary` flags all four contextual false friends in one pass: `"ঘণ্টা-প্রতিষ্ঠাতা"` (`bell-founder`), `"মেজাজ"` (`temper` of bronze), `"লুকিয়ে ছিল"` (`lingered`), and `"লিখে দেবেন"` (`dictate`). |
| **`B-4.5C-N1`** | **Negative Guard** (Must PASS Cleanly) | **4.5C:** Ordinary Psychological `"temper"`, Institutional `"founder"`, Hiding `"lurked"`, and Spoken `"Please"` | `The founder of the orphanage lost his temper when he discovered the thief had hidden behind the coal-shed. "Please lock the gate at once," he told the watchman.` | `"অনাথ আশ্রমের প্রতিষ্ঠাতা মেজাজ হারালেন যখন তিনি দেখলেন চোরটা কয়লা-ঘরের পেছনে লুকিয়ে ছিল। 'দয়া করে এক্ষুনি গেটটা তালা দিয়ে দাও,' তিনি দারোয়ানকে বললেন।"` | **Zero false positives:** Here `"প্রতিষ্ঠাতা"` (founder of the orphanage), `"মেজাজ হারালেন"` (lost his temper), `"লুকিয়ে ছিল"` (had hidden), and `"দয়া করে"` (spoken `"Please"`, not SMS `"pls"`) are all 100% semantically accurate and pass with **zero** warnings! |

---

### 2.3 Set C — Sealed Literary Evaluation Corpus (Blind End-to-End Benchmark)

#### 1. Corpus Composition & Strict Isolation Rules
Set C is a **completely unseen benchmark corpus** of **5 English literary manuscripts** (`1,500–2,000 words` and `50–70 prose paragraphs` each, totaling `~8,000–10,000 words`) spanning five genres:
1. **Story C-01:** Literary Fiction
2. **Story C-02:** Mystery / Detective Fiction
3. **Story C-03:** Contemporary Urban Fiction
4. **Story C-04:** Historical Fiction
5. **Story C-05:** Speculative / Craft-Worldbuilding Fiction

#### 2. Non-Negotiable Provenance Rules for Set C
1. **External Human Custody:** Set C manuscripts **must be prepared and held by the human evaluator outside the AI Studio development environment** until PPH-4 implementation is frozen (or provided only at two controlled execution checkpoints: Checkpoint 1 [Pre-PPH-4 Baseline Translation on frozen PPH-3 code] and Checkpoint 2 [Post-PPH-4 Evaluation Translation on frozen PPH-4 code]).
2. **Never Generated in the Implementation Session:** Argon **must not** author, brainstorm, or inspect Set C stories prior to or during PPH-4 coding.
3. **Zero Feedback Loop into PPH-4 Code:** During Checkpoint 1 (translating Set C on the frozen PPH-3 codebase to establish the Set C baseline), Argon acts solely as an automated execution runner: Argon **must not** inspect Set C's baseline errors to modify or tune PPH-4 rules. To guarantee this physically, **Option 1 (Preferred)** is to freeze PPH-4 code on a git branch/tag first, run Set C on the `pph-3-frozen` tag and on the `pph-4-frozen` tag back-to-back after all PPH-4 code is locked, or **Option 2** is to run Set C baseline in an isolated runner without reading the generated outputs during PPH-4 implementation.

---

## 3. Pre-Implementation Baseline Requirements

Before writing or modifying a single line of application code for `PPH-4.1`, the following baseline steps must be executed and archived in `Pilot-1/PPH-4/baselines/`:

1. **Preserve Historical Pilot 1 & Pilot 1.5 Artifacts:**
   - All files under `Pilot-1/corpus/`, `Pilot-1/evaluations/`, `Pilot-1/reports/`, and `Pilot-1/Pilot-1.5-Human-Review/` remain frozen and read-only.
2. **Record Frozen Implementation State (`pph3-baseline-manifest.json`):**
   - Record SHA-256 checksums and exact line counts of:
     - `/lib/types.ts` (`319 lines`)
     - `/lib/terminology.ts` (`11,440 lines`)
     - `/lib/gemini-service.ts` (`4,518 lines`)
     - `/lib/terminology.test.ts` (`19,451 lines`, `212` tests)
     - `/app/api/translate/route.ts` (`145 lines`)
   - Record exact model configuration (`Stage 1, 2, 5: gemini-2.5-flash`; `Stage 3, 4: gemini-3.1-flash-lite-preview`).
3. **Establish Existing Test Suite Baseline:**
   - Run the existing 212 unit tests in `/lib/terminology.test.ts` and archive the exact execution log (`212/212 passing`).
4. **Establish Set A Pre-Implementation Baseline (`set-a-pre-pph4-baseline.json`):**
   - Run all 27 Set A regression assertions (`T-4.1-01` .. `T-4.5C-06`) against the **unmodified PPH-3 codebase** and record the exact pre-implementation failure count (`0/27` expected on the unguarded defect assertions), proving every Set A test is a genuine **fail-before** test.
5. **Establish Set B Pre-Implementation Baseline (`set-b-pre-pph4-baseline.json`):**
   - Run all 36 `Set B-SPEC` assertions (`18` Positive challenge assertions + `18` Negative overcorrection guards) against the **unmodified PPH-3 codebase**:
     - Record how many of the `18` Positive challenge cases fail on PPH-3 (`fail-before` proof).
     - Record that all `18` Negative overcorrection guards pass on PPH-3 (`18/18` baseline non-overcorrection floor).
6. **Establish Set C Pre-Implementation Baseline Translation (`Pilot-1/PPH-4/set-c-baseline-runs/`):**
   - Translate the 5 sealed Set C stories using the **unmodified PPH-3 implementation** in fresh, uncontaminated sessions.
   - Archive all raw Stage 1–5 outputs, chunk boundaries, glossary states, and deterministic lint reports.
   - *(Critical Anti-Leakage Rule)*: To guarantee zero leakage from Set C into PPH-4 code, Set C manuscripts are Either:
     - **(Protocol 3A — Recommended Blind A/B Execution at Freeze):** Held completely outside the workspace by the user until `PPH-4.1`–`PPH-4.5` are 100% implemented and frozen on Set A + Set B; then Set C is executed back-to-back on the archived `PPH-3` snapshot and the frozen `PPH-4` build in a single locked evaluation run. This makes it **chronologically impossible** for Argon to see Set C while writing PPH-4 code while still producing the exact pre-PPH-4 vs. post-PPH-4 baseline on Set C!
     - **(Protocol 3B — Pre-Implementation Execution):** Executed prior to PPH-4 coding via an automated batch script without opening or inspecting the Set C texts or translations during PPH-4 development.

---

## 4. Post-Implementation Evaluation & Five-Metric Disaggregated Reporting

Once all five PPH-4 milestones (`PPH-4.1` through `PPH-4.5`) are complete and frozen, the post-implementation evaluation must be executed using **identical inputs, identical chunking/windowing parameters, and identical model configurations**, and reported across **five strictly disaggregated metrics** (never merged into a single composite percentage or score):

### Metric 1: Known Regression Improvement (Set A)
- **Measurement:**
  - Pre-PPH-4 vs. Post-PPH-4 pass rate on the `27` Set A unit tests (`T-4.1-01` .. `T-4.5C-06`).
  - Pre-PPH-4 vs. Post-PPH-4 defect resolution count across all 22 documented Pilot 1 / Pilot 1.5 defects (`7 Major`, `13 Moderate`, `2 Internal Audit`).
- **Reporting Format:** `X / 27` unit assertions passing; `Y / 22` Pilot 1.5 defects deterministically caught/repaired.

### Metric 2: Unseen / Out-of-Distribution Challenge Improvement (Set B)
- **Measurement:**
  - Reported separately for **`Set B-SPEC` (18 Positive Cases)** and **`Set B-HOLD` (Externally Held Positive Cases)**:
    - Pre-PPH-4 pass rate vs. Post-PPH-4 pass rate per milestone (`PPH-4.1`, `PPH-4.2`, `PPH-4.3`, `PPH-4.4`, `PPH-4.5A/B/C`).

### Metric 3: Unseen Literary Quality Improvement (Set C — Independent Human Evaluation)
- **Measurement:**
  - Blind bilingual review packets generated for Set C (**Pre-PPH-4 Translation** vs. **Post-PPH-4 Translation**) evaluated by the independent native Bangla literary reviewer (Muse):
    - Per-story and corpus-mean scores across all 8 literary dimensions (Meaning Fidelity, Prose Naturalness, Authorial Voice, Character/Dialogue Register, Worldbuilding/Terminology Continuity, Cross-Chunk Cohesion, Stage 4 Polish, Publication Readiness).
    - Total count of **Major**, **Moderate**, and **Minor** defects on Set C (Pre-PPH-4 vs. Post-PPH-4), broken down by PPH-4 defect category (`4.1` Literal/Measurement, `4.2` Continuity, `4.3` Directed Pronoun/Kinship, `4.4` Compound Boundary, `4.5` Stage 4 Quality Control).

### Metric 4: New Defects / Regressions Introduced
- **Measurement:**
  - Count of existing `212` baseline tests broken (`must be 0`).
  - Count of paragraphs in Set A, Set B, or Set C where the **Pre-PPH-4 translation was accurate** and the **Post-PPH-4 code or prompt changes introduced a new semantic, numerical, register, or stylistic defect**.
  - Every newly introduced defect must be listed individually with full English source, Pre-PPH-4 Bangla, Post-PPH-4 Bangla, and root cause.

### Metric 5: False Positives and Overcorrections
- **Measurement:**
  - Failure count on the **18 `Set B-SPEC` Negative Guard Cases** (`B-4.1-N1..N3`, `B-4.2-N1..N3`, `B-4.3-N1..N3`, `B-4.4-N1..N2`, `B-4.5A-N1..N2`, `B-4.5B-N1`, `B-4.5C-N1`) and `Set B-HOLD` negative cases.
  - Count of **False Positive Lint Warnings** or **Destructive Sanitizer Overcorrections** in Set C where a legitimate literary translation (e.g., valid `"বা"` disjunction, valid `"শতাংশ"` land decimal, valid `"কফি"` beverage, valid `"মেজাজ"` mood, valid `"প্রতিষ্ঠাতা"` institutional founder, or valid colour `"তামাটে মেঘ"`) was wrongly flagged or overwritten by a PPH-4 rule.

---

## 5. Leakage Prevention & Provenance Ledger

To prevent test contamination or misleading claims about what is "unseen", the table below maintains an explicit, permanent provenance record of every test corpus and fixture across the project:

| Corpus / Fixture Set | Exact Location / Identifier | Seen by Argon Before PPH-4 Code Freeze? | Used to Design PPH-4 Rules? | Allowed in Regression Suite? | Provenance Classification & Leakage Controls |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PPH-1..PPH-3 Unit Suite** (`212` tests) | `/lib/terminology.test.ts` (`L1–19451`) | **Yes** | Yes (PPH-1..3) | Yes (Baseline Preservation) | **`[SEEN — LEGACY BASELINE]`**: Must remain 100% passing (`212/212`). |
| **Pilot 1 Stories 01–05 & Pilot 1.5 Reviews** (`Set A`, `27` tests) | `Pilot-1/corpus/story-01..05-original.md`<br>`Pilot-1/Pilot-1.5-Human-Review/`<br>`T-4.1-01` .. `T-4.5C-06` | **Yes** | **Yes** (Primary diagnostic source for PPH-4) | **Yes (`Set A`)** | **`[SEEN — DESIGN & KNOWN REGRESSION SET A]`**: Never described as unseen. Used to verify that known Pilot 1.5 defects are fixed. |
| **`Set B-SPEC` Challenge Cases** (`36` tests: `18` Positive, `18` Negative) | Defined in Section 2.2 of `Pilot-1/PPH-4/PPH-4-Generalization-Gate.md` (`B-4.1-P1` .. `B-4.5C-N1`) | **Yes** (Authored by Argon during this specification extension turn) | **No** (Must not be hardcoded into implementation rules) | **Yes (`Set B-SPEC`)** | **`[DISCLOSED — AUTHORED IN SPEC SESSION]`**: Explicitly disclosed as authored by Argon during specification planning. Protected by the **Anti-Hardcoding Covenant** (`git diff` audit verifies none of the surface nouns/numbers of `Set B-SPEC` are hardcoded as literal strings in `/lib/terminology.ts` or `/lib/gemini-service.ts`). |
| **`Set B-HOLD` External Challenge Fixtures** | Supplied externally by the user after PPH-4 implementation freeze | **No** (`Strictly Unseen prior to code freeze`) | **No** | Evaluated Post-Freeze (`Set B-HOLD`) | **`[UNSEEN — EXTERNAL CHALLENGE HOLD-OUT]`**: Held outside the workspace until all PPH-4 code is frozen. |
| **`Set C` Sealed Literary Evaluation Corpus** ($\ge 5$ stories) | Held externally by the user outside the development environment | **No** (`Strictly Sealed / Unseen prior to code freeze`) | **No** | Evaluated Post-Freeze (`Set C`) | **`[SEALED — EXTERNAL BLIND LITERARY CORPUS]`**: Prepared and held by human evaluator outside this session. Never inspected, translated, or used as examples during PPH-4 development. |

---

## 6. Measurable Acceptance Thresholds & Gate Criteria

A PPH-4 milestone **must not pass** merely because its original Pilot 1.5 regression example passes. Every milestone and the final PPH-4 release must satisfy both **Deterministic Safeguard Thresholds** and **Independent Literary Quality Thresholds**:

### 6.1 Deterministic Safeguard Thresholds (Required for Every Milestone `PPH-4.1` – `PPH-4.5`)

| Evaluation Dimension | Metric | Minimum Acceptance Threshold (Hard Gate) | Verification Method |
| :--- | :--- | :--- | :--- |
| **1. Legacy Baseline Preservation** | Pass rate on existing PPH-1..3 unit test suite | **`100%` (`212 / 212` passing)** | Automated `node:test` execution on `/lib/terminology.test.ts` |
| **2. Set A — Known Regression Success** | Pass rate on Set A unit tests (`T-4.1-01` .. `T-4.5C-06`) for the milestone | **`100%` (`27 / 27` passing across PPH-4; `100%` of milestone subset)** | Fail-before (`0%`) $\rightarrow$ Pass-after (`100%`) verified via `node:test` |
| **3. Set B-SPEC — Positive Challenge Generalization** | Pass rate on `Set B-SPEC` Positive challenge cases (`B-4.1-P1` .. `B-4.5C-P1`) | **`100%` (`18 / 18` passing)** with **zero hardcoded `Set B-SPEC` surface nouns** in `/lib/*` | `node:test` execution + `git diff` Anti-Hardcoding audit |
| **4. Set B-SPEC — Zero Overcorrection Floor (Negative Guards)** | Pass rate on `Set B-SPEC` Negative counter-factual cases (`B-4.1-N1` .. `B-4.5C-N1`) | **`100%` (`18 / 18` passing — `0%` false-positive rate)** | `node:test` execution verifying zero false lint flags and zero corrupted legitimate translations |
| **5. Set B-HOLD — Blind Challenge Generalization** | Pass rate on externally supplied `Set B-HOLD` fixtures (if provided at freeze) | **$\ge 90\%$ on positive challenge cases** and **`100%` (`0` false positives) on negative guards** | Post-freeze blind execution against frozen PPH-4 code |
| **6. Build & Static Analysis Integrity** | TypeScript compilation & ESLint verification | **`0` compile errors, `0` lint errors, `0` lint warnings** | `compile_applet` and `lint_applet` |

---

### 6.2 Set C — Sealed Literary Corpus Acceptance Thresholds (Independent Human Review)

Because literary translation quality involves nuances beyond deterministic linters, Set C requires **independent human literary evaluation** (using the blind Pilot 1.5 review protocol) rather than relying solely on Argon's self-assessment:

| Evaluation Dimension on Sealed Set C ($\ge 5$ Unseen Stories) | Measurable Acceptance Threshold (Post-PPH-4 vs. Pre-PPH-4 Baseline on Set C) |
| :--- | :--- |
| **1. Targeted PPH-4 Defect Class Reduction** | **$\ge 75\%$ reduction** in total Major + Moderate defects belonging to the five PPH-4 target classes (`Literal/Numeric Corruption`, `Measurement Unit Distortion`, `Compound-Noun Glossary Bleed`, `Cross-Chunk/Window Pronoun & Object Split`, `Inline "X বা Y" Hesitation & Homophone Collisions`) compared to the Pre-PPH-4 Set C baseline. |
| **2. Zero Catastrophic Literal / Numeric / Compound Corruptions** | **`0` Major defects** in Set C caused by: (a) Stage 4 corrupting a verbatim ASCII/digit string, (b) `"শতাংশ"` mistranslating fractional `tenths/hundredths/thousandths`, (c) Stage 4 injecting an out-of-window glossary compound onto a sibling noun phrase, or (d) ungrounded stem-repeat `"X বা X-এর"` hesitation doublets surviving Stage 4. |
| **3. Overcorrection & Collateral Damage Ceiling (Metric 4 & Metric 5)** | **`0` Major regressions** and **$\le 1$ Moderate regression across the entire 5-story Set C corpus** where a PPH-4 deterministic sanitizer or prompt rule degraded a passage that was accurate in the Pre-PPH-4 Set C baseline. |
| **4. Independent Overall Literary Quality Score** | Corpus-mean independent reviewer score **$\ge 4.50 / 5.00$** across Set C, with **non-negative delta ($\Delta \ge 0.00$)** in Prose Naturalness and Authorial Voice compared to the Pre-PPH-4 Set C baseline (proving that deterministic consistency guards did not make the Bangla prose robotic or wooden). |

---

## 7. Compliance & Stop Condition Verification

1. **Read-Only Compliance:** Zero application source files (`/lib/*`, `/app/*`, `/components/*`), prompts, model configurations, persistent glossaries, manuscripts, translations, or Pilot 1 / Pilot 1.5 reports have been modified.
2. **Deliverable Created:** `Pilot-1/PPH-4/PPH-4-Generalization-Gate.md` (`/.aistudio/artifacts/brain/628fd082-8608-45f0-ab7c-0d7ef84c2a82/Pilot-1/PPH-4/PPH-4-Generalization-Gate.md`).
3. **Stop Condition Reached:** Stopping here as instructed. Awaiting explicit user authorization and Pre-Implementation Baseline confirmation before beginning `PPH-4.1`.

---

## 8. Protocol-Selection Lock: Option B (`Protocol 3A — Deferred Blind Set C Execution`)

- Per user authorization, **Option B — Deferred Blind Set C Execution (`Protocol 3A`)** is locked as the governing evaluation protocol for `Set C` (see `Pilot-1/PPH-4/PPH-4-Protocol-3A-Selection-Addendum.md`).
- Because the external `Set C` manuscripts remain sealed under independent evaluator custody outside the development environment throughout PPH-4 development, `Set C` was not translated prior to PPH-4 coding. Instead, after `PPH-4.1`–`PPH-4.5` are implemented and frozen, the same five externally held `Set C` manuscripts will undergo a **Blinded Paired Retrospective Comparison** using the preserved, unmodified PPH-3 snapshot (`Pilot-1/PPH-4/baselines/pph3-source-manifest.json` & `/tmp/pph3-frozen-snapshot/`) and the frozen PPH-4 build under identical model and runtime parameters, with randomized output anonymization and explicit epistemic labeling in all subsequent reports.

