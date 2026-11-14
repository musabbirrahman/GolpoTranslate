# GolpoTranslate PPH-4.3 — Plan Addendum (ChatGPT Review Response)

**Date:** 2026-11-14
**Addendum to:** `GolpoTranslate-PPH4.3-Implementation-Plan.md` (53,459 bytes, 388 lines, drafted 2026-11-14)
**Status:** PLANNING ONLY — NOT AUTHORIZED. This addendum revises the plan. It does not authorize implementation, and it modifies no application code, tests, prompts, configuration, manuscripts, or frozen artifacts. The original plan file is preserved unchanged; all revisions live in this addendum.
**Prepared by:** Muse (project lead), in response to ChatGPT's review of the PPH-4.3 plan (accepted in principle; implementation authorization withheld pending this revision).
**Baseline:** post-PPH-4.5 code, repository commit `56fc49f`, suite 229/229.

## §A. Occurrence-level validation (ChatGPT concern 1)

### A.1 The defect in the plan as drafted

The plan's §5.3 defines the signature extractor as returning per-occurrence data (`occurrences` with spans), but its §5.4 lint contract validates the **paragraph-aggregated** families set: "If the signature set is a single register and it contradicts the rule's defaultRegister, emit a finding… If the signature set is mixed/empty, emit nothing." A paragraph with two dialogue occurrences — one correct (`তুমি`) and one wrong (`তুই`) for the same dyad — produces families `{tumi, tui}` → "mixed → emit nothing" → the violation escapes detection. The aggregation is the bug. The occurrence data was collected but never used as the unit of validation.

### A.2 Revised unit of validation: the dialogue occurrence

**Definition.** A *dialogue occurrence* is one quoted span in a paragraph (English or Bangla), with its start/end offsets and reading-order index within the paragraph. The occurrence — not the paragraph — is the unit of validation, of attribution, of allowed-shift evaluation, and of targeted repair.

**Revised extractor contract (plan §5.3 amended).** `extractDialogueSecondPersonRegisterSignatures` returns occurrences as before, with two corrections:
- The quote-span extractor must **not** reuse the existing `buildCrossChunkContinuityBlock` quote regex (`gemini-service.ts:1829`), which requires 4–140 characters inside the quotes. Short dialogue (`"আয়।"`, `"দে।"`) would be missed entirely. The extractor uses its own span matcher with **minimum quote length 1** (any non-empty quoted span counts).
- Each occurrence carries `tier` (the single register attested inside that occurrence, or `mixed` if the occurrence itself contains two registers), `kind` (`pronoun` / `imperative`), `start`, `end`, `text`. An occurrence with no pronoun and no imperative marker has no tier and is not validatable (nothing to check).

**Revised lint contract (plan §5.4 superseded).** The single-rule signature is replaced:

```ts
export function lintParagraphDirectedPronouns(
  paragraph: ParagraphPair,
  rules: ReadonlyArray<DirectedAddressRule>,
  options?: {
    characters?: ReadonlyArray<CharacterMemoryItem>;
    dyad?: { speaker: string; addressee: string }; // caller-asserted dyad for the paragraph
  }
): DirectedPronounFinding[]
```

- The lint pairs English and Bangla occurrences **by reading order** within the paragraph (§D.3 for the pairing rule and its guard).
- Each occurrence is attributed (§D) and checked against **its own** applicable rule. A finding is emitted per offending occurrence and carries `occurrenceIndex`, `span`, `speaker`, `addressee`, `expectedRegister`, `foundTier`.
- An occurrence whose tier is `mixed` (two registers inside one quote) is itself a finding (`register_violation`, "mixed registers within one dialogue occurrence") — it does not cancel out.
- An occurrence with no tier is skipped (not a finding).
- The paragraph-level families set is retained only as a diagnostic summary. **No pass/fail decision in any test or in the pipeline may be based on the aggregated set.**

**Revised sanitizer behavior (plan §5.8 amended).** Rule 4.3-S1/S2 targeted repair is per-occurrence: for each occurrence in the candidate whose tier contradicts the applicable rule/lock while the draft's *paired* occurrence (same index) carries the conforming tier, replace **that occurrence's span only** with the draft's span text. If draft/candidate occurrence counts differ (pairing fails), fall back to whole-paragraph draft revert. The correct occurrence in a mixed paragraph is never touched.

**New acceptance assertion (added to T-4.3-03).** A paragraph with two occurrences for the same dyad — occurrence 1 correct (`তুমি`, e.g. `"তুমি কি রসিদটা চাও?"`) and occurrence 2 wrong (`তুই`, e.g. `"বাটিটা দে।"`) — yields **exactly one** finding, on occurrence 2, with occurrence 2's span. Zero findings on occurrence 1. The old aggregated behavior (zero findings on the paragraph) is the explicit fail case.

**New acceptance assertion (added to T-4.3-05).** Draft with two occurrences (both `তুমি`); candidate flips only the second to `তুই`. The sanitizer reverts **only the second span**; the first span is byte-identical to the draft.

## §B. Scoped allowed shifts (ChatGPT concern 2)

### B.1 The defect in the plan as drafted

The plan's §5.4 matches `allowedShiftCondition` as a paragraph-level substring/regex on the English text. A trigger ("thief", "boy", "get out") in one dialogue occurrence would exempt a shift in a different occurrence — or, read loosely, a different dyad in the same paragraph.

### B.2 Revised definition: occurrence-scoped, addressee-specific

- `allowedShiftCondition` **stays a string** (the trigger phrase/regex). The structured-type option was considered and rejected as unnecessary surface: the scoping is defined by the matching semantics, not by the type. (The plan's §5.1 field is unchanged.)
- **Occurrence scope.** The trigger is matched against the **English text of the same dialogue occurrence** (via the §D.3 pairing), never against the whole paragraph. A trigger in occurrence 1 exempts only a shift in occurrence 1.
- **Addressee specificity.** A condition lives on one `DirectedAddressRule` and can only exempt that rule's own `(speaker -> addressee)` dyad. A trigger in an occurrence belonging to dyad X never exempts dyad Y — even in the same paragraph, even with the same trigger word.
- **Fail-closed on unevaluable conditions.** If occurrence pairing fails for a paragraph (quote counts differ, §D.3), the condition cannot be evaluated against a specific occurrence — so the shift is **not** permitted and a finding is emitted. An exemption must be positively established; it is never assumed.
- **Multiple triggers.** If a rule's condition lists several triggers (e.g. `"thief" / "get out"`), any one of them in the same occurrence satisfies the condition for that occurrence only.

**New acceptance assertion (added to T-4.3-04).** A paragraph with two occurrences for the same dyad: occurrence 1 contains the trigger (`"Get out of my courtyard, you thief!"` → তুই, permitted) and occurrence 2 contains a তুই shift with **no** trigger in its own occurrence → exactly one finding, on occurrence 2. The trigger in occurrence 1 must not exempt occurrence 2.

## §C. Stage 4 lock authority (ChatGPT concern 3)

### C.1 The defect in the plan as drafted

The plan's §5.7/§5.8 say a window may "legitimately harmonize" an unlocked dyad and that the ledger then records the harmonized value, but never define what makes a harmonization legitimate. As drafted, any first model choice in Window 1 could become an unquestioned permanent lock enforced on all later windows.

### C.2 Authority levels for a directed-register lock

Every lock in the Chapter Dialogue Register Ledger and the Stage4CrossWindowLedger carries an **authority level** and **provenance** (the paragraphs / windows / rules that established it). Levels, highest first:

| Level | Name | Source | Enforceable (S1/S2 auto-revert)? |
|---|---|---|---|
| **A** | Authoritative rule | An explicit `DirectedAddressRule` — from Stage 1 output, the normalizer applied to an explicit single (non-slash) Stage 1 register, or an owner/user lock | **Yes.** Overrides everything below. A harmonization contradicting a Level A rule is illegitimate and is reverted by S1. |
| **B** | Deterministic resolution | The normalizer's resolution of a slash-ambiguous Stage 1 register (first-listed wins, plan §5.2) | **Yes.** Overrides Level C. A harmonization agreeing with Level B creates an enforceable lock. |
| **C** | Established evidence | The same register observed in **≥2 independent observations** (separate paragraphs, preferably separate chunks/windows), with no Level A/B source contradicting it | **Yes**, once established. A harmonization that is itself the second confirming observation promotes the lock to Level C. |
| **D** | Provisional observation | A single observation, or a harmonization agreeing with no Level A/B/C source | **No.** Prompt guidance + flag only. Never auto-revert. Promoted to Level C on a second independent confirming observation; becomes Level E if contradicted. |
| **E** | Conflicting evidence | ≥2 observations disagreeing, with no Level A/B resolution | **No.** Recorded with full provenance (both values, their paragraphs, their levels); surfaced as a conflict flag in the window guidance and the Stage 5 report. Never auto-revert. Resolution requires a Level A rule or a human decision. |

### C.3 The harmonization legitimacy test

A Stage 4 harmonization from an unlocked state creates an **enforceable** lock if and only if **one** of these holds:
1. It agrees with a Level A rule; or
2. It agrees with the Level B normalizer resolution (when one exists); or
3. It is itself the second independent confirming observation of a value already observed once (promoting Level D → Level C) — and no Level A/B source contradicts it.

Otherwise the harmonization is **provisional (Level D)**: it is recorded with its window/paragraph provenance, offered to later windows as a prompt preference ("Window 1 used তুমি for Zoya↔Tania; prefer তুমি unless the text signals otherwise"), and its contradiction is flagged — but it is never enforced by S2 and never recorded as a lock.

### C.4 Worked cases

- **D-04 (legitimate).** Window 1 harmonizes Zoya ↔ Tania to `তুমি`. The normalizer resolves Stage 1's dual `"তুমি/তুই (Dialogue)"` to `তুমি` (first-listed, Level B). The harmonization agrees with Level B → **legitimate, enforceable lock** → S2 reverts Window 2's `তুই` to `তুমি`. T-4.3-02's expected outcome is unchanged.
- **Arbitrary first choice (provisional).** Suppose Window 1 had harmonized the same unlocked dyad to `তুই` instead, contradicting the Level B resolution (`তুমি`). The harmonization agrees with no Level A/B source (and Stage 3's consistent `তুই` is Level C evidence that Level B outranks — see below) → **provisional only**. Window 2 is guided toward `তুই` by prompt, not forced; if Window 2 uses `তুমি`, the result is Level E conflicting evidence, flagged for human review. The split persists in the text but is **detected and reported**, never silently "fixed" by an arbitrary choice.
- **Level B vs Level C precedence.** Stage 3's consistent renderings are Level C evidence, but Level B (deterministic, derived from Stage 1's own stated register order) outranks them. Rationale: Stage 3's renderings are downstream model behavior on an unlocked dyad and can themselves be the arbitrary choice; the normalizer is deterministic and chapter-consistent. This precedence is a deliberate design decision, stated here so ChatGPT can challenge it: if the reviewer holds that ≥2 consistent Stage 3 observations should outrank first-listed ordering, the correction is to demote Level B below Level C — the rest of the design is unchanged.
- **Stage 3 consistency as Level C.** Where no Level A/B source exists (Stage 1 stated a single register — which is itself Level A — or stated nothing), a register observed consistently in ≥2 Stage 3 paragraphs is Level C and enforceable. A harmonization agreeing with it is legitimate; one contradicting it with no higher source is provisional.

### C.5 Ledger representation

Each lock records: `dyad`, `register`, `authorityLevel` (A–E), `provenance` (paragraph indices and window/chunk numbers that established it, plus the source rule id where applicable), and, for Level E, the competing values with their provenances. The ledger never stores a bare register without its level and provenance. A lock's level can only move **up** (D → C on confirmation, any level → A on an explicit rule) or to E on contradiction; it is never silently overwritten by a later observation.

## §D. Reliable dyad attribution (ChatGPT concern 4)

### D.1 The defect in the plan as drafted

The plan's §5.4/§5.5 say attribution is "the ledger's job" without defining how either side of a directed relationship is established. A dialogue tag ("X said") establishes the speaker; it says nothing about the addressee. As drafted, nothing prevented a lock from being built on speaker-only evidence.

### D.2 Speaker attribution

The speaker of a dialogue occurrence is established by, in precedence order:
1. **A dialogue tag adjacent to the quote** — a dialogue verb (`said`, `asked`, `whispered`, `replied`, `murmured`, `shouted`, `called`, `answered`, and their Bangla equivalents in the Bangla text) whose subject is a **proper name** matching a known character (English canonical name or Bangla name). "Adjacent" means the tag is in the same sentence as the quote, or in the immediately preceding/following sentence of the same paragraph.
2. **A narrative clause adjacent to the quote whose subject is a proper name** — e.g. `"Why would I touch the router?" Zoya set the bowl down…` attributes the quote to Zoya. (This matters: story-03 [P15] has no "said" tag; the attribution is a narrative clause.)
3. **A caller-supplied dyad** (plan §5.4 `options.dyad`) — the pipeline or test asserts the dyad from chapter context.

**A pronoun subject does NOT attribute.** `"…?" he asked`, `"…," she said` — a pronoun tag establishes no speaker deterministically. The occurrence is unattributed for lock creation unless the caller supplies the dyad. (This is why D-05's [P15] lock comes from an explicit Stage 1 rule, not from inferring "he" = Pranabesh.)

### D.3 Addressee attribution and quote pairing

The addressee is established by, in precedence order:
1. **A vocative name inside the quote at its edges** — `, Name` / `Name,` / `Name?` / `Name!` / the name as the whole quote — matching a known character's English or Bangla name. (E.g. `", Subimal"`, `", Rafi"`, `", Farhan"`, `", Tovan"`.)
2. **A caller-supplied dyad.**

**The addressee is never inferred from the speaker alone.** Knowing Zoya spoke does not establish she spoke to Tania — others may be present. Speaker-only evidence cannot create a lock and cannot serve as ledger evidence.

**Quote pairing (English ↔ Bangla).** Occurrences pair by **reading order** within the paragraph: the i-th English quote pairs with the i-th Bangla quote. This pairing is what lets the English side supply speaker/addressee and the Bangla side supply the register signature. **Guard:** if the English and Bangla quote counts differ in a paragraph, pairing is abandoned for that paragraph — all its occurrences are unattributed for validation and lock creation, unless the caller supplies the dyad. (See §K.1 for the trade-off.)

### D.4 Both sides required; unattributed dialogue creates nothing

- **Lock creation requires both sides.** A dyad lock enters the ledger only when speaker **and** addressee are both established for at least one occurrence (or the lock comes from an explicit Stage 1 rule).
- **Validation with one side** is permitted only when the caller supplies the missing side via `options.dyad`. Otherwise the occurrence is skipped.
- **Unattributed occurrences are skipped, not guessed.** An occurrence that cannot be attributed is recorded in a diagnostics list as `unattributed_dialogue` (paragraph index, occurrence index, span) — **not** a finding, **not** a lock, **not** evidence. The ledger never contains a lock derived from unattributed text. A paragraph of unattributed dialogue is unguarded by this milestone, and that limitation is stated here rather than papered over.

## §E. Occurrence-local matching for proper-name / vocative replacement

The plan's §5.4 vocative check is revised to be occurrence-local, matching the §A design:

- For **each English occurrence**, check whether it contains an explicit proper-name vocative. **Vocative position rule:** the name must sit at the quote's edge — at the start followed by `,` (`"Farhan, check the pier…"`) or at the end preceded by `,` (`"…, Sevren?"`, `"…, Farhan,"`). A name mentioned mid-quote (`"I told Sevren about it"`) is a **mention, not a vocative**, and the check does not apply.
- If a vocative is present, check the **paired Bangla occurrence only** (same index, §D.3) for the character's Bangla proper name vs a kinship noun. A proper name present in a *different* occurrence never covers a missing name in this one; a kinship noun in a different occurrence never triggers a finding for this one.
- Finding code `vocative_name_replaced_by_kinship`, with `suggestedRepair` restoring the Bangla proper name in place of the kinship noun — only where the name is established (rule or character list). Never invent a name.
- **New acceptance assertion (added to T-4.3-04).** A paragraph with two occurrences: occurrence 1 keeps its vocative proper name (`ফারহান`) and occurrence 2 replaces its vocative (`Sevren` → `ভাই`) → exactly one finding, on occurrence 2, with occurrence 2's span. Occurrence 1's correct name must not suppress occurrence 2's finding.

## §F. Narrative cousin references vs direct vocatives (separate checks)

The plan's §5.4 conflates two different phenomena under one vocative check. They are separated into two distinct checks with distinct finding codes, because they have different triggers, different evidence, and different repairs:

### F.1 Narrative kinship rendering (non-quoted text)

- **Trigger:** the English word `"cousin"` (or another kinship term) in **narrative, non-quoted** text.
- **Rule:** it must render as the locked compound kinship term (`চাচাতো ভাই` / `মামাতো ভাই` / `খুড়তুতো ভাই`, per the relationship as Stage 1 extracted it) or the rule's `lockedKinshipOrVocative` value. Bare `ভাই` (which asserts biological brotherhood) is forbidden for a cousin.
- **Finding code:** `narrative_kinship_bare_bhai` (new). Severity high. The check operates on the non-quoted spans of the paragraph.
- **Control case:** story-05 [P28] (`"তোভান কেবল তার চাচাতো ভাইই ছিল না…"`) passes — the narrative rendering is correct and must not be flagged.

### F.2 Direct vocative (quoted text)

- **Trigger:** a vocative in quoted dialogue — either a proper name in vocative position (§E) or the kinship word itself used as a vocative (`"Let the pot cool, cousin"` in [P46]).
- **Rule:** the Bangla quote must use the locked vocative (the character's proper name, or `দাদা`/`ভাইয়া` per the rule) — never bare `ভাই` unless the rule explicitly locks `ভাই` as the vocative (i.e. the addressee is genuinely a younger brother).
- **Finding code:** `vocative_name_replaced_by_kinship` (proper name replaced) or `vocative_kinship_bare_bhai` (kinship vocative rendered as bare `ভাই` against the lock). Both are occurrence-local (§E).
- **Why separate:** [P28] (narrative, correct), [P31] (vocative proper name replaced), and [P46] (vocative "cousin" → bare "ভাই") are three different defects. A single check cannot assert all three, and a narrative pass cannot catch a vocative error (or vice versa). T-4.3-04 asserts each separately (§I).

### F.3 Cousin-side specificity (limitation, stated)

Which compound applies (`চাচাতো` vs `মামাতো` vs `খুড়তুতো`) depends on the relationship direction, which only Stage 1's relationship extraction can supply. If Stage 1 does not specify the side, the lint can only **forbid bare `ভাই`** — it cannot select the correct compound. Selecting the compound is Stage 1 / prompt responsibility, not the deterministic lint's. (See §K.5.)

## §G. Stage 5 rule resolution

The plan's §5.9 item 4 says Stage 5 surfaces the directed-pronoun findings; it does not define which rules Stage 5 uses when sources disagree. Defined now:

- **Precedence (highest first):** (1) explicit `DirectedAddressRule`s from Stage 1 (Level A); (2) the Stage 4 ledger's **enforceable** locks only (Levels A–C, §C.2) — provisional (Level D) and conflicting (Level E) ledger entries are **not** used as rules at Stage 5; (3) the normalizer's resolution (Level B).
- **Conflict handling.** If a Stage 4 ledger lock contradicts a Stage 1 rule, the **Stage 1 rule wins**. The discrepancy is reported as a new finding, `stage4_ledger_conflict` (severity high, with the ledger value, the rule value, and the establishing paragraphs), meaning "Stage 4 enforced the wrong lock" — Stage 5 never silently overwrites an authoritative rule with a Stage 4 value.
- **Occurrence-aware at Stage 5 too.** Stage 5 runs the same occurrence-aware lint (§A), not a paragraph-aggregated check — otherwise Stage 5 would reintroduce the §A.1 escape hatch.
- **Provenance on every finding.** Each Stage 5 directed-pronoun finding carries the rule it was checked against, that rule's authority level, and the paragraphs that established it, so a human reviewer can judge it without re-deriving the ledger.
- **Wiring (verified anchors).** `mergeVerificationReportWithTerminologyLint` (`lib/terminology.ts:4926`, params `MergeVerificationReportParams` at :4895) gains two optional params: `directedAddressRules?: DirectedAddressRule[]` and `stage4RegisterLocks?: ReadonlyArray<{ dyad: { speaker: string; addressee: string }; register: BanglaSecondPersonRegister; authorityLevel: 'A'|'B'|'C'|'D'|'E'; provenance: number[] }>`. The merge runs `lintParagraphDirectedPronouns` per paragraph with the resolved rules and folds the findings into the report with `source: 'deterministic_lint'`. Stage 5 is **read-only reporting** — it surfaces findings; it does not rewrite finalized text.
- **Read-only, no re-litigation.** Stage 5 does not re-decide lock authority; it applies the precedence above and reports. If the precedence itself is wrong for a case, that is a plan-level issue, not a Stage 5 decision.

## §H. Integration-level D-04 test (revised T-4.3-02)

### H.1 The defect in the plan as drafted

T-4.3-02 as drafted tests a pre-seeded ledger: it builds a ledger object and asserts the ledger detects the split. That proves the ledger data structure, not the mechanism — it never exercises the actual Stage 4 window sequence (window splitting → Window 1 harmonization → ledger update → Window 2 prompt → sanitizer enforcement).

### H.2 Revised T-4.3-02: an integration test on the real window sequence

The test drives the **real** `runLiteraryEditingPass` (`lib/gemini-service.ts:2703`) with a deterministic stub executor — the established test pattern in this repo (`lib/terminology.test.ts` already injects `stage4Executor` stubs, e.g. lines 6544, 14792; the stub type is `Stage4Executor`, `:2323`, and it receives `{englishParagraphs, banglaParagraphs, prompt, systemInstruction, windowIndex, totalWindows, startParagraphIndex, endParagraphIndex, precedingEditedBanglaContext}` and returns a `RawStage4Response` (`:2317`, `{editedParagraphs, editorialNotes, editorialChanges}`)).

**Harness (exact):**
- A compact 6-paragraph chapter (Zoya ↔ Tania dialogue in paragraphs 2–3 and 5–6; paragraphs 1 and 4 are non-dialogue narrative), run with explicit `windowSize: 3` → Window 1 = [P1–P3], Window 2 = [P4–P6]. The small window size is a **test parameter**; the mechanism is window-size-independent, and the production default (`STAGE4_DEFAULT_WINDOW_SIZE = 15`, `:2343`) and Pilot 1's (20) are unchanged.
- Characters: Zoya and Tania with Stage 1 profiles `"Pronouns: সে/তার (Narrative), তুমি/তুই (Dialogue)"` (the unlocked dual). No explicit rule is supplied — the harmonization's legitimacy must come from the Level B normalizer resolution (§C.4), which is part of what the test proves.
- **Stub executor behavior (canned, deterministic):** for `windowIndex === 0`, return the draft paragraphs with [P2, P3] harmonized to `তুমি`; for `windowIndex === 1`, return the draft paragraphs unchanged (keeping `তুই` in [P5, P6]). The stub **records every prompt it receives** (the established `capturedPrompt` pattern, cf. `terminology.test.ts:6544`).
- **Assertions (all deterministic, all on the real sequence):**
  1. The final `editedParagraphs` are all `তুমি` for the Zoya ↔ Tania dyad — i.e. the real window sequence + ledger + sanitizer aligned Window 2 to Window 1's harmonization (Rule 4.3-S2 enforced through the actual pipeline, not a pre-seeded object).
  2. The Window 2 prompt the stub received contains the `[CROSS-WINDOW REGISTER ALIGNMENT]` directive with `Zoya <-> Tania = তুমি` and its authority level (Level B) — the ledger actually propagated the lock into the next window's prompt.
  3. The Window 1 prompt does **not** contain a pre-existing lock for the dyad (the lock was created by the harmonization, not seeded).
  4. Mixed-occurrence paragraph (in Window 2): a paragraph with two occurrences — occurrence 1 correct (`তুমি`), occurrence 2 wrong (`তুই`) — comes out with **only occurrence 2 reverted**; occurrence 1 is byte-identical to the draft.
  5. A control window pair in which the stub harmonizes to a value **contradicting** the Level B resolution (e.g. `তুই` against normalizer `তুমি`) produces **no S2 revert** — the final text keeps the split and the ledger records Level E conflicting evidence (asserted via the Window 2 prompt carrying a conflict flag, not an alignment directive). This pins §C.4's arbitrary-choice case.
- **No new test ID.** This is the revised T-4.3-02, not an additional test. The suite stays **234** (212 + 4 + 3 + 10 + 5). The old pre-seeded-ledger assertions are removed, not kept alongside.

## §I. T-4.3-04 must require deterministic evidence (not prompt-block output)

### I.1 The defect in the plan as drafted

T-4.3-04 as drafted asserts the continuity block "tracks `তুই`/`তুমি`/`আপনি`, flags the drift, and the vocative check flags [P31]" with the hedge "(the block or the lint reports…)". The continuity block's output is **prompt text** — asserting on it proves the prompt was written, not that the defect is detected or repaired. A test that can pass on prompt output alone is not a regression test.

### I.2 Revised T-4.3-04 assertions (deterministic only)

The test passes or fails **only** on deterministic function outputs:
1. `lintParagraphDirectedPronouns` on [P29] (with rule `Sevren -> Tovan = তুমি`) returns a `register_violation` finding (expected `তুমি`, found `তুই` via `তোর`/`রাখ`); on [P18] with the same rule it returns **zero** findings.
2. `sanitizeStage4EditedParagraph` on a [P29]-style pair (draft `তুমি`, candidate `তুই`, applicable rule) reverts the candidate to the draft's register (Rule 4.3-S1).
3. The vocative finding on [P31] comes from `lintParagraphDirectedPronouns` (`vocative_name_replaced_by_kinship`, with `suggestedRepair` restoring `সেভরেন`) — and the sanitizer applies that repair on the candidate.
4. The narrative/vocative split (§F) is asserted separately: [P28] narrative `চাচাতো ভাই` passes with zero findings; a narrative bare-`ভাই` rendering of "cousin" returns `narrative_kinship_bare_bhai`; [P46] vocative "cousin" → bare `ভাই` returns `vocative_kinship_bare_bhai`.
5. The continuity block's DIALOGUE REGISTER section may be asserted as a **secondary soft check** (its presence), but it is not part of the pass/fail determination.

**General rule (applies to all five tests, added to §8):** no test may pass on prompt output alone. Every test's pass/fail is determined by deterministic function outputs — lint findings, sanitizer outputs, ledger contents, signature sets, or the integration test's final assembled paragraphs and recorded prompts. Prompt-block text is supporting evidence only.

## §J. Revised acceptance assertions

The acceptance bar is unchanged: **234/234** via `npx tsx --test lib/chunker.test.ts lib/terminology.test.ts`, `npm run build` passes, eslint clean on all changed files. The following assertions are **added** to (or replace parts of) the plan's §6/§8. No new test IDs are added; all additions are assertions inside T-4.3-01..05.

1. **Occurrence-level (T-4.3-03, T-4.3-05):** mixed-occurrence paragraph → exactly one finding, on the wrong occurrence's span (§A.2); mixed-occurrence sanitizer case → only the flipped span reverted (§A.2).
2. **Scoped shifts (T-4.3-04):** trigger in occurrence 1 does not exempt occurrence 2 (§B.2); `allowedShiftCondition` stays a string trigger matched per-occurrence, per-dyad; unevaluable condition → no exemption (fail-closed).
3. **Lock authority (T-4.3-02, integration):** D-04 harmonization legitimate via Level B, enforced (§C.4); arbitrary contradicting harmonization → no S2 revert, Level E conflict recorded (§H.2 assertion 5); every lock carries level + provenance (§C.5).
4. **Attribution (T-4.3-02/03/04):** speaker via proper-name tag/narrative clause or caller dyad; pronoun tags do not attribute (§D.2); addressee via vocative or caller dyad, never inferred from the speaker (§D.3); quote-count mismatch → unattributed, no lock, no validation (§D.3); unattributed occurrences recorded as diagnostics, not findings (§D.4).
5. **Vocative occurrence-local (T-4.3-04):** two-occurrence control — correct name in occurrence 1 does not suppress the finding on occurrence 2 (§E); vocative-position rule applied (mid-quote mention is not a vocative).
6. **Narrative/vocative split (T-4.3-04):** [P28] passes; narrative bare-`ভাই` → `narrative_kinship_bare_bhai`; [P46] → `vocative_kinship_bare_bhai` (§F).
7. **Stage 5 (verification, not a new test):** Stage 5 precedence Stage 1 rule > enforceable ledger locks > normalizer; `stage4_ledger_conflict` reported on disagreement; findings carry rule + level + provenance; Stage 5 uses the occurrence-aware lint (§G). Verified by Muse during verification (behavioral checks on the merge path), not by a new test number.
8. **Deterministic-evidence rule (§I.2):** no test passes on prompt output alone.
9. **Verification procedure (added to plan §8):** Muse independently reproduces 234/234 **and** re-runs behavioral spot checks for the new assertions (mixed-occurrence lint + sanitizer, scoped-shift control, arbitrary-harmonization control, unattributed-dialogue handling, quote-count-mismatch guard). The integration test (revised T-4.3-02) is verified by reading its stub behavior and recorded prompts, not by trusting its description.

## §K. Unresolved trade-offs (stated honestly)

1. **Quote-order pairing.** English and Bangla quotes pair by reading order. If a translator reorders, splits, or merges quotes across the pair, pairing breaks and the affected occurrences become unattributed (validation skipped). No deterministic fix exists without a full alignment model; the count-mismatch guard is the mitigation, and the gap is visible in diagnostics rather than hidden.
2. **Pronoun dialogue tags.** `"…?" he asked` cannot be attributed deterministically. Such occurrences need a caller-supplied dyad or are skipped. This means real dialogue — including D-05's [P15] — is only validatable when the caller supplies the dyad. The alternative (pronoun antecedent resolution) is a model judgment, not a deterministic rule, and is out of scope.
3. **First-listed normalizer heuristic.** "First-listed wins" is a deterministic convention, not a semantic truth — Stage 1's ordering may itself be arbitrary. It is ranked Level B (below explicit rules) for exactly that reason, and an explicit rule or owner lock overrides it. If ChatGPT holds that first-listed ordering should not outrank ≥2 consistent Stage 3 observations, the correction is a one-line precedence change (demote Level B below Level C); the rest of the design is unchanged.
4. **Provisional/conflicting final text.** When evidence conflicts and no authoritative rule exists, the final text may retain a register split — flagged for human review in Stage 5, not silently "fixed". The milestone guarantees detection and reporting in that case, not a split-free chapter. A split-free guarantee would require imposing an arbitrary choice, which is what concern 3 forbids.
5. **Cousin-side specificity.** The lint forbids bare `ভাই` for a cousin but cannot select `চাচাতো` vs `মামাতো` vs `খুড়তুতো` unless Stage 1 supplies the side (§F.3). Selecting the compound is Stage 1's job.
6. **Vocative edge ambiguity.** A name at a quote's edge that functions as a mention rather than a vocative is rare; the edge-position rule errs toward flagging it (human review) rather than missing a genuine replacement. The error direction is deliberate: a false flag costs a review; a missed replacement ships a wrong vocative.
7. **Caller-supplied dyads.** The `options.dyad` escape hatch makes tests writable, but in production it means the pipeline must actually supply dyads from chapter context — if the caller passes a wrong dyad, the lint validates against the wrong rule. The dyad must come from the ledger/chapter state, never guessed per paragraph. The implementation report must state where each caller obtains its dyad.

## §L. What this addendum changes in the plan (exact list)

| Plan section | Change |
|---|---|
| §5.1 `DirectedAddressRule` | **Unchanged.** `allowedShiftCondition` stays a `string` trigger; the structured-type option is not adopted. |
| §5.3 signature extractor | **Amended:** quote extractor minimum length 1 (must not reuse the :1829 regex's 4–140 window); occurrences are the unit of validation (§A.2). |
| §5.4 `lintParagraphDirectedPronouns` | **Superseded:** single-rule signature replaced by `(paragraph, rules, options?: {characters?, dyad?})`; findings gain `occurrenceIndex`, `speaker`, `addressee`; register violations are per-occurrence; `allowedShiftCondition` matching is occurrence-scoped and per-dyad, fail-closed on unevaluable conditions (§B.2); vocative check is occurrence-local with the vocative-position rule (§E); narrative kinship is a separate finding code (§F.1). |
| §5.2 normalizer + §5.7 ledger + §5.8 sanitizer | **Amended:** authority levels A–E added (§C.2); S1/S2 enforce only enforceable locks (A/B/C); provisional → flag only; conflict → flag, no revert; harmonization legitimacy test added (§C.3); locks carry level + provenance, never silently overwritten (§C.5). |
| §5.5 Chapter Dialogue Register Ledger | **Amended:** ledger entries carry authority level + provenance; unattributed dialogue contributes no lock (§D.4). |
| §5.9 item 4 (Stage 5) | **Amended:** Stage 5 rule resolution defined — precedence, `stage4_ledger_conflict`, provenance on findings, occurrence-aware lint at Stage 5, read-only reporting (§G). Two optional params added to `MergeVerificationReportParams`. |
| §6 T-4.3-02 | **Revised:** pre-seeded-ledger test replaced by the integration test on the real Stage 4 window sequence with a stub executor (§H). No new test ID. |
| §6 T-4.3-03 | **Amended:** mixed-occurrence assertion added (§A.2). |
| §6 T-4.3-04 | **Revised:** deterministic-evidence requirement (§I.2); narrative/vocative split assertions (§F); scoped-shift control assertion (§B.2); two-occurrence vocative control (§E). |
| §6 T-4.3-05 | **Amended:** mixed-occurrence sanitizer assertion added (§A.2). |
| §8 acceptance | **Amended:** revised assertions §J.1–§J.9 added; deterministic-evidence rule added; suite stays 234/234; no new test IDs. |
| Everything else | **Unchanged.** Scope (D-04/D-05/D-06/D-23), test inventory (T-4.3-01..05), B-SPEC (3P+3N), fail-before evidence, scope boundaries (§7), homograph guard (§5.3 step 4), and the authorization requirement all stand. |

---

*Addendum prepared 2026-11-14 by Muse (project lead). It revises the PPH-4.3 Implementation Plan in response to ChatGPT's review. The original plan file is preserved unchanged. No implementation is authorized by this addendum; implementation still requires the owner's explicit authorization after ChatGPT independently reviews this addendum.*
