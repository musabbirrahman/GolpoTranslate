# GolpoTranslate — Pilot 1.5 Independent Human Review Package

## 1. Package Overview

This directory (`Pilot-1/Pilot-1.5-Human-Review/`) contains a clean, self-contained, blinded review package prepared for independent native Bangla literary evaluation following the completion of **Pilot 1** and the **Pilot 1 Post-Execution Evidence Reconciliation Audit**.

No application code, prompts, model configurations, original manuscripts, final Stage 4 Bangla translations, or existing evaluation reports were modified in preparing this package.

---

## 2. Package Directory Structure

```text
Pilot-1/Pilot-1.5-Human-Review/
├── README.md                                                  # Package overview, verification & reconciled counts
├── Reviewer-Guidelines.md                                     # Independent native Bangla literary evaluation instructions
├── review-packets/
│   ├── story-01-bilingual-review.md                           # The Apricot Pit (Literary Fiction)
│   ├── story-02-bilingual-review.md                           # The Third Carbon at Curzon Lane (Mystery / Suspense)
│   ├── story-03-bilingual-review.md                           # Muted Microphone (Contemporary Fiction)
│   ├── story-04-bilingual-review.md                           # The Indigo Measurer's Chain (Historical Fiction)
│   └── story-05-bilingual-review.md                           # The Glass-Ringer of Veldtmere (Fantasy / Speculative Fiction)
└── response-templates/
    ├── story-01-reviewer-response-template.md                 # Structured response form for Story 01
    ├── story-02-reviewer-response-template.md                 # Structured response form for Story 02
    ├── story-03-reviewer-response-template.md                 # Structured response form for Story 03
    ├── story-04-reviewer-response-template.md                 # Structured response form for Story 04
    └── story-05-reviewer-response-template.md                 # Structured response form for Story 05
```

---

## 3. Reconciled Corpus Metrics & Source Verification

All five bilingual review packets were assembled directly from the frozen English source manuscripts (`Pilot-1/corpus/story-01..05-original.md`) and the corresponding final Stage 4 literary-edited Bangla translations (`Pilot-1/translations/story-01..05-bangla.md`, Section 1: `## চূড়ান্ত সাহিত্যিক বাংলা অনুবাদ (Stage 4 Final Output)`).

In accordance with the **Pilot 1 Post-Execution Evidence Reconciliation Audit**, the exact reconciled counts across the five stories are **`273` prose paragraphs** and **`9,229` pure prose English words** (with `16` standalone `---` scene-break markers, which accounted for the `16`-token difference in the raw whitespace-split count of `9,245` tokens):

| Story ID | Title | Genre | Reconciled Prose Paragraphs | Paragraph IDs | Scene Breaks (`---`) | Scene Break Positions (After Paragraph ID) | Pure Prose English Words | Raw Token Count (Incl. `---` Markers) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`story-01`** | *The Apricot Pit* | Literary Fiction | **59** | `[P01]`–`[P59]` | **3** | `[P19]`, `[P35]`, `[P48]` | **1,800** | 1,803 |
| **`story-02`** | *The Third Carbon at Curzon Lane* | Mystery / Suspense | **54** | `[P01]`–`[P54]` | **3** | `[P08]`, `[P22]`, `[P36]` | **1,974** | 1,977 |
| **`story-03`** | *Muted Microphone* | Contemporary Fiction | **54** | `[P01]`–`[P54]` | **3** | `[P15]`, `[P28]`, `[P44]` | **1,709** | 1,712 |
| **`story-04`** | *The Indigo Measurer's Chain* | Historical Fiction | **53** | `[P01]`–`[P53]` | **3** | `[P09]`, `[P21]`, `[P38]` | **1,861** | 1,864 |
| **`story-05`** | *The Glass-Ringer of Veldtmere* | Fantasy / Speculative Fiction | **53** | `[P01]`–`[P53]` | **4** | `[P05]`, `[P20]`, `[P31]`, `[P45]` | **1,885** | 1,889 |
| **TOTAL** | **5 Stories** | **5 Genres** | **273** | **100% Aligned** | **16** | **100% Preserved** | **9,229** | **9,245** |

---

## 4. Verification & Blinding Guarantees

Each of the five bilingual review packets has been verified against the following packaging requirements:

1. **Exact Source-to-Translation Correspondence:** Each packet pairs the exact English manuscript from `Pilot-1/corpus/` with its corresponding final Stage 4 Bangla translation from `Pilot-1/translations/`.
2. **1:1 Paragraph Order & Alignment (`[P01]`–`[PNN]`):** Every prose paragraph in the English original and final Stage 4 Bangla translation carries a matching `[P01]`–`[PNN]` identifier (`59`, `54`, `54`, `53`, and `53` paragraphs respectively; `273` total).
3. **Scene-Break Preservation (`---`):** All `16` standalone `---` scene breaks are preserved in identical positions in both the uninterrupted reading views (Sections 1 and 2) and the paragraph-by-paragraph bilingual navigation reference (Section 3).
4. **Exclusion of Intermediate Stage 3 Output:** Only the final Stage 4 Bangla output is included; no Stage 3 draft sentences or Stage 3 vs. Stage 4 comparison labels (`*(Stage 4 Refined)*`, `*(Stage 3 Preserved Unchanged)*`) appear anywhere in the review packets.
5. **Zero Post-Hoc Edits:** Every Bangla paragraph is reproduced verbatim from the frozen Pilot 1 Stage 4 output without manual correction or alteration.
6. **Complete Blinding:** All review packets, guidelines, and response templates exclude Argon's scores, Stage 5 automated verification findings, prior defect classifications, recommended corrections, and model-generated literary judgments.
