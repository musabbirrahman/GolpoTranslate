# GolpoTranslate PPH-4.3 — Plan Addendum 2 (Second ChatGPT Review Response)

**Date:** 2026-11-14
**Addendum to:** `GolpoTranslate-PPH4.3-Implementation-Plan.md` (53,459 bytes, drafted 2026-11-14) and `GolpoTranslate-PPH4.3-Plan-Addendum-20261114.md` (37,201 bytes, Addendum 1).
**Status:** PLANNING ONLY — NOT AUTHORIZED. This addendum revises the plan and Addendum 1. It does not authorize implementation, and it modifies no application code, tests, prompts, configuration, manuscripts, or frozen artifacts. The original plan and Addendum 1 are preserved unchanged; all revisions live in this addendum.
**Prepared by:** Muse (project lead), in response to ChatGPT's second review of the PPH-4.3 plan addendum (substantially improved; implementation authorization still withheld pending this focused revision).
**Baseline:** post-PPH-4.5 code, repository commit `56fc49f`, suite 229/229.

## §1. Level B precedence settled: it depends on an explicit Stage 1 contract

### 1.1 Verified fact: the current Stage 1 contract does NOT guarantee ordering

ChatGPT is right, and the code confirms it. The Stage 1 prompt (`buildStage1WindowPrompt`, `lib/gemini-service.ts:910`) instructs (verified 2026-11-14, lines :968–970): *"For each established relationship pair… record the exact reciprocal address pair in 'pronouns' and 'relationships' so dialogue never switches mid-chapter between তুই and তুমি or between তুমি and আপনি."* Nothing in that instruction — or anywhere in `STAGE1_RESPONSE_SCHEMA` (`:209`) — states that slash-separated alternatives are ordered by preference. The prompt's UNCERTAINTY SAFEGUARD (same section) cuts the other way: it tells Stage 1 to mark an unestablished register `"Uncertain / Not established in source"` rather than guessing — which treats a slash pair as an *unresolved list*, not a preference ordering. Determinism (first-listed wins) does not establish linguistic correctness, and the normalizer cannot distinguish "deliberate preference" from "unresolved alternatives" from the order alone.

**Therefore Addendum 1 §C.2's Level B row is amended as follows.** A normalizer resolution is an enforceable Level B lock **only** when the Stage 1 output was produced under a contract that explicitly guarantees preference ordering. Otherwise it is a provisional preference (Level D).

### 1.2 The contract amendment (part of implementation, inside the already-planned Stage 1 prompt change)

The plan's §5.9 item 1 already amends the Stage 1 prompt (require `directedAddressRules`, forbid slash registers unless an `allowedShiftCondition` is cited). The ordering guarantee is added as one sentence alongside that change — not a separate prompt edit:

> **PREFERENCE-ORDERED ALTERNATIVES:** If the passage does not yet establish a single directed register for a pair, and you must list alternatives separated by `/`, list them in order of preference, most-preferred first (e.g. `তুমি/তুই` means তুমি is preferred). If you cannot prefer one, mark the pair `Uncertain / Not established in source` instead of listing alternatives.

### 1.3 The mechanism: an explicit, fail-closed flag

The normalizer gains an explicit option (plan §5.2 amended):

```ts
normalizeCharacterDirectedRegisters(
  characters, dyads,
  options?: { preferenceOrdered?: boolean }  // default: false
): DirectedAddressRule[]
```

- `preferenceOrdered: true` — the caller asserts the Stage 1 output was produced under the amended contract (which contains the §1.2 sentence). The slash resolution is a Level B lock (enforceable).
- `preferenceOrdered: false` (the default) — the resolution is a **provisional preference (Level D)**: prompt guidance and flagging only, never an enforceable lock, never an S1/S2 auto-revert.
- The default is deliberately fail-closed: if any caller forgets the flag, the resolution degrades to provisional rather than silently becoming enforceable.
- **Coupling guard.** The production caller passes `true` only because the deployed Stage 1 prompt contains the §1.2 sentence. That coupling is real, so the implementation must include a test asserting the Stage 1 prompt contains the ordering sentence — if the sentence is ever removed from the prompt, the test fails rather than the flag silently lying.
- **Legacy outputs.** Stage 1 outputs produced before the amendment (including all Pilot 1 outputs, e.g. Zoya ↔ Tania's `"তুমি/তুই (Dialogue)"`) carry no ordering guarantee and are treated as `preferenceOrdered: false` → provisional. **The milestone does not retroactively enforce locks on legacy Stage 1 outputs.** A legacy dyad becomes enforceable only when a new Stage 1 run (under the amended contract) or an explicit rule establishes it.
- **Test implication.** The D-04 test (revised T-4.3-02) constructs its Stage 1 character profiles per the amended contract and passes `preferenceOrdered: true` — so its Level B lock and S2 enforcement stand for new runs. T-4.3-01 gains an assertion: with `preferenceOrdered: false` (or omitted), the same slash input yields a provisional preference, not an enforceable lock.

## §2. Observed evidence separated from enforceable authority (ChatGPT Important 1)

### 2.1 The inconsistency in Addendum 1, corrected

Addendum 1 §C.2 defined Level C as requiring "≥2 independent observations, with no Level A/B source contradicting them" — but §C.4 then described Stage 3's consistent `তুই` renderings as "Level C evidence" for Zoya ↔ Tania even though Level B resolves the same dyad to `তুমি`. Those two statements cannot both hold. The error was conflating *repeated evidence that the model prefers a rendering* with *authority to enforce that rendering*. They are not equivalent, and the corrected definitions below supersede Addendum 1 §C.2 (Level C row) and §C.4 (the "Stage 3 consistency as Level C" paragraph).

### 2.2 Two ledger structures, not one

The ledger is split into two explicitly distinct parts:

- **The Evidence Record** — a factual log of every observed register rendering, with its source paragraph, window/chunk, and level at the time of observation. It is never enforceable by itself. A repeated Stage 3 choice is recorded here even when it confers no authority.
- **Enforceable Locks** — only Levels A, B, and C entries, each with its level and provenance. Only these may drive S1/S2 auto-revert or Stage 5 rule resolution.

**Corrected Level C definition:** the same register observed in ≥2 independent observations (separate paragraphs, preferably separate chunks/windows) **and** no Level A or Level B source contradicting it. If a Level A/B source contradicts the observations, the observations remain in the Evidence Record (visible for audit) but do **not** become a Level C lock.

**The D-04 case, resolved.** Stage 3's consistent `তুই` renderings for Zoya ↔ Tania are Evidence Record entries, not a Level C lock — because Level B (under the §1 contract) resolves the dyad to `তুমি`. Window 1's harmonization to `তুমি` agrees with Level B and creates the enforceable lock. The `তুই` observations are not deleted or hidden; they are recorded as the prior state the harmonization superseded.

### 2.3 Lock transitions on contradiction (Addendum 1 §C.5 superseded)

Addendum 1 §C.5 said "a lock can move from any level to E on contradiction." That is wrong for Level A and imprecise for the rest. The transition table below replaces it:

| Lock level | Contradicted by Level A rule | Contradicted by ≥2 independent observations (no Level A involved) | Single contradicting observation |
|---|---|---|---|
| **A** | — (cannot be contradicted by a higher level) | **Never downgraded.** The contradiction is reported as a `level_a_conflict` finding (the *text* contradicts the rule — the text is wrong, the rule stands) and S1 reverts the text. The contradiction is recorded in the Evidence Record. The lock's authority is untouched. | Same: reported, text reverted, authority untouched. |
| **B** | **Superseded** (retained for audit, no longer enforceable; the Level A rule governs). | Moves to **E** (conflicting evidence), no longer enforceable, flagged for human resolution. | Recorded + flagged; the lock stands and remains enforceable. |
| **C** | **Superseded** (same as B). | Moves to **E**. | Recorded + flagged; the lock stands. |
| **D** | Superseded / discarded (it was provisional). | Moves to **E** (the evidence now conflicts). | Moves to **E** (a single contradiction against a single observation is already a conflict). |
| **E** | Resolved by the Level A rule (the rule governs; the conflict entry is marked resolved). | Stays **E** until a Level A rule or a human decision resolves it. | Stays **E**. |

Key points: an explicit Level A rule **never** loses authority merely because Stage 3 or Stage 4 contradicts it — the contradiction is evidence that the text is wrong, not that the rule is. Levels move **up** only (D → C on confirmation; any level → A on an explicit rule) or to **E** on the conditions above; they are never silently overwritten by a later observation.

## §3. Equal-count quote reordering (ChatGPT Important 2)

### 3.1 The risk, documented as undetected

Addendum 1 §D.3 pairs English and Bangla occurrences by reading order, guarded only by a count-mismatch check. That guard cannot detect **equal-count reordering**:

> English: (1) Zoya speaks to Tania. (2) Tania speaks to Zoya.
> Bangla: (1) Tania speaks to Zoya. (2) Zoya speaks to Tania.

Both sides have two quotations. Reading-order pairing succeeds structurally but pairs the wrong speakers and addressees — and could produce a false register finding, an incorrect lock, or a bad sanitizer repair. This is an **undetected pairing risk**: no count check can catch it, and PPH-4.3 does not build a semantic alignment engine. Reading-order pairing must not be presented as more reliable than it is.

### 3.2 Corroboration: what makes a pairing trustworthy

A pairing's trustworthiness is graded, per paragraph:

- **Exact.** A paragraph with exactly one English quote and one Bangla quote has exactly one possible pairing — reordering is impossible. Single-occurrence pairings are exact by construction and count as corroborated for lock creation and auto-revert.
- **Corroborated (multi-occurrence).** The pairing is corroborated when at least one of these holds: (i) the English and Bangla vocatives agree for the paired occurrences (the English vocative matches a character's English name and the Bangla vocative matches the *same* character's Bangla name, via the character list); (ii) the English and Bangla dialogue tags agree (same speaker name on both sides); (iii) the caller supplied the dyad for the paragraph *and* the rule is symmetric for the dyad (both directions share the same register, so a direction flip cannot change the expected register).
- **Contradicted.** The English and Bangla vocatives disagree for a paired occurrence (English occurrence 1 addresses Tania; Bangla occurrence 1 addresses Zoya), or the tags disagree → the pairing is **abandoned for the paragraph**. All its occurrences become unattributed (Addendum 1 §D.4): no findings derived from the pairing, no lock, no repair.
- **Uncorroborated (multi-occurrence, no vocative/tag evidence either way).** The pairing is usable for **flagging only**: a finding may be emitted, but it carries `pairing: 'uncorroborated'` so a human reviewer knows the attribution rests on reading order alone. It is **not** usable for lock creation or auto-revert (S1/S2).

### 3.3 What the guard permits and forbids

- **Create or enforce a lock** from a pairing: only an exact or corroborated pairing.
- **Auto-revert (S1/S2)** on a multi-occurrence paragraph: only an exact or corroborated pairing.
- **Flag** on an uncorroborated pairing: permitted, with the `pairing: 'uncorroborated'` marker on the finding.
- **Contradicted pairing**: nothing — no finding, no lock, no repair; a `pairing_contradicted` diagnostic is recorded.

### 3.4 New test assertions (added to T-4.3-03)

- **Reordered pair (contradicted).** English: occurrence 1 Zoya → Tania (vocative `", Tania"`), occurrence 2 Tania → Zoya (vocative `", Zoya"`). Bangla: occurrence 1 Tania → Zoya (vocative `", জোয়া"`), occurrence 2 Zoya → Tania (vocative `", তানিয়া"`). Reading-order pairing would cross the speakers. Assertions: the lint returns **zero** register findings derived from the pairing; the ledger gains **no** lock from the paragraph; the sanitizer leaves the paragraph unchanged; a `pairing_contradicted` diagnostic is recorded.
- **Uncorroborated pair.** Same structure with **no** vocatives or tags on either side, and a register split across the two occurrences. Assertions: a finding **may** be emitted, carrying `pairing: 'uncorroborated'`; **no** lock is created; the sanitizer does **not** auto-revert.
- **Single-occurrence exactness.** A one-quote paragraph's pairing is exact: a register violation is found, a lock may be created, and the sanitizer may revert — the corroboration requirement does not apply.

## §4. Sanitizer fallback replaced with flag-only behavior (ChatGPT Important 3 and review §1.A)

### 4.1 The plan's fallback, superseded

The plan's §5.8 ("else revert the paragraph to the draft") and Addendum 1 §A.2 ("If draft/candidate occurrence counts differ (pairing fails), fall back to whole-paragraph draft revert") are **superseded**. The fallback is replaced with flag-only behavior:

- **Reliable alignment** (occurrence counts match AND the pairing is exact or corroborated, §3.2): repair only the offending occurrence(s), as in Addendum 1 §A.2.
- **Uncertain alignment** (counts differ, or a multi-occurrence pairing is uncorroborated and the repair would require choosing which span to replace): **do not repair**. Emit a diagnostic finding `register_alignment_uncertain` (flag-only, severity medium, carrying the paragraph index, the draft/candidate occurrence counts, and the reason). **Preserve the candidate's unrelated improvements** — return the candidate unchanged.
- **Diagnostic channel (exact).** The sanitizer accepts an optional `onRegisterDiagnostic?: (finding: DirectedPronounFinding) => void` callback (or equivalently an out-param array). `runLiteraryEditingPass` surfaces each diagnostic as an **editorial note** (the existing human-visible channel in its return value) so the user sees it immediately after editing, and the Stage 5 lint re-derives the same condition as a `register_alignment_uncertain` finding in the verification report, so it persists.

### 4.2 Answering the question: is there a separately justified safety rule?

**No — not for register.** Verified 2026-11-14 in `sanitizeStage4EditedParagraph` (`lib/gemini-service.ts:2636–2646`): the existing whole-paragraph reverts are triggered **only** by terminology/glossary findings — (1) the edited paragraph newly introduces a `compound_headword_bleed` the draft did not have, or (2) the edited paragraph has more `definite_violation` + `high` severity terminology findings than the draft (the `countHighViolations` check). Both are PPH-4.4 glossary safety mechanisms. Neither is a justification for reverting a whole paragraph over a register flip, and neither is changed by this addendum. There is no existing pipeline rule whose purpose requires a register whole-paragraph revert, so none is invoked.

**Worked example (ChatGPT's).** Stage 4 improves a paragraph's imagery and flow but accidentally merges two dialogue quotations (draft 2 occurrences, candidate 1). Under the old fallback the whole paragraph would revert to the draft, discarding the imagery and flow improvements. Under this addendum: no repair, a `register_alignment_uncertain` diagnostic is emitted, the candidate's improvements are preserved, and a human reviews the merged quotation.

## §5. Production source of caller-supplied dyads (review item 4)

### 5.1 The problem

Addendum 1 §D defines how a dyad is attributed, and its `options.dyad` parameter lets the caller supply one — but it never says where the production pipeline gets that dyad. If the only source is "the test supplies it," the tests could pass on manually supplied dyads while production silently skips most dialogue. The production sources are defined here, in precedence order.

### 5.2 Production dyad sources

1. **Textual attribution in the paragraph** (Addendum 1 §D.2/D.3) — a proper-name dialogue tag or narrative clause (speaker) plus a vocative (addressee). This is the primary source and the only one that can both validate and create locks.
2. **Ledger match** — the paragraph contains a vocative/tag naming characters for whom the ledger holds an enforceable lock (Levels A–C); the dyad is the locked dyad matching those names. (This is a special case of (1): the names come from the text, the rule comes from the ledger.) It can validate, and it can serve as ledger evidence.
3. **Continuity attribution (validation-only)** — the immediately preceding paragraph in the same chunk/window was attributed to dyad X by source (1) or (2), **and** no scene break separates them, **and** the current paragraph contains no dialogue tag naming a different speaker, no vocative naming a different addressee, and no narrative mention of a third character's name, **and** the current paragraph contains at least one quoted dialogue occurrence. Then the current paragraph is attributed to dyad X **for validation only**: findings may be emitted, but the attribution creates **no lock**, serves as **no ledger evidence**, and never triggers an auto-revert (S1/S2). This is the source that makes D-05's [P30]/[P32] flaggable in production — those paragraphs have no tag and no vocative, and their drift must be caught, but a continuity guess must never rewrite text.
4. **Unattributed** — none of the above applies. The occurrences are skipped (diagnostic `unattributed_dialogue`), with no validation, no lock, and no repair.

### 5.3 Multiple possible dialogue partners

If more than one addressee is possible for an occurrence — e.g. no vocative, and two characters are present in the scene with no way to tell which is addressed — the occurrence is **ambiguous and unattributed**: skipped, diagnostic recorded, no finding, no lock, no repair. The ledger never picks a partner. Concretely: an occurrence is attributable only when its addressee is **uniquely determined** (by a vocative, by a ledger match on a name present in the paragraph, or by continuity attribution under §5.2(3) with no competing candidate). A narrative mention of a third character's name in the paragraph is a competing candidate and blocks continuity attribution.

### 5.4 `options.dyad` in production

In production, `options.dyad` is supplied **only** by sources (2) and (3) — the pipeline passes a dyad only when the ledger or continuity establishes it. It is never guessed per paragraph. In tests, `options.dyad` stands in for a production source, and each test that uses it must state **which** production source its dyad stands in for (textual / ledger / continuity). A test whose dyad stands in for nothing in production is not a valid test of the production path.

### 5.5 Coverage measurement (verification requirement, not a new test number)

The verification memo must report attribution coverage, so the gap is measured rather than silent:
- On **all defect and B-SPEC paragraphs in the test suite** (available in the repo): per paragraph, attributed (by source) vs unattributed, and the findings produced on the attributed set.
- On **the five Pilot 1 stories' real Stage 3 drafts**: the same table, supplied by Argon from the artifact store as part of the implementation report (the drafts live there, not in the repo). Muse verifies the table against the supplied drafts where they are provided; where they are not, the table is labeled Argon-reported, not independently reproduced.
- **No pass/fail threshold is set.** This is a measurement, not a gate — the point is that the coverage gap is visible and quantified, so nobody can claim the lint covers dialogue it never sees.

## §6. Trigger grammar for `allowedShiftCondition` (review item 5 and §1.B)

### 6.1 The problem

Addendum 1 §B keeps the trigger as a string and gives `"thief" / "get out"` as an example, without defining what the string means. An implementation could treat it as an unrestricted regex, a substring, or a word — and accidentally exempt far more than intended.

### 6.2 The grammar (exact)

A trigger expression is a string of **one or more literal phrases separated by `|`** (alternation). That is the only operator.

- **Each literal is matched literally and case-insensitively** against the English text of the same dialogue occurrence (Addendum 1 §B.2 — quote text only, not the tag or the narrative).
- **Word boundaries at both ends.** A literal matches only when the character before the match is a non-word character or the string start, and the character after the match is a non-word character or the string end. Word characters are `[A-Za-z0-9']` (the apostrophe is a word character, so `"thief"` does not match inside `"thief's"`). Consequence: `"thief"` matches `"you thief!"` and `"thief,"` but **not** `"thievery"`; `"get out"` matches `"Get out of my courtyard"` (case-insensitive phrase, boundaries at both ends).
- **No other regex metacharacters are interpreted.** The characters `* + ? . ( ) [ ] { } ^ $ \` have no special meaning in a trigger.
- **Validation at rule-construction time.** The normalizer (when building a rule from Stage 1 output) **rejects** a trigger containing any metacharacter other than the `|` separator, and treats the condition as absent: **no exemption is granted**, and a diagnostic `invalid_shift_condition` is recorded. A malformed trigger fails loudly at rule creation and fail-closed at match time — it never silently broadens an exemption, and it never kills the whole translation (the rule proceeds without the shift exemption).
- **Implementation constraint.** The matcher must be a hand-written literal matcher (e.g. `indexOf`-based with boundary checks), or a RegExp built **only** from escaped literals joined by `|` with boundary assertions. **Never `new RegExp(rawTrigger)` on the raw string.** Unrestricted regex execution is forbidden for this feature.

### 6.3 Tests (assertions added to T-4.3-04)

- `"thief"` matches `"you thief!"` and `"thief,"`; does **not** match `"thievery"`.
- `"get out"` matches `"Get out of my courtyard"` (case-insensitive).
- `"thief|get out"` matches either literal.
- A trigger containing `*` or `.` is rejected at rule construction: the condition is treated as absent (the shift is **not** exempted) and `invalid_shift_condition` is recorded.
- B-4.3-N3 still passes (`"Get out of my courtyard, you thief!"` satisfies both triggers in the same occurrence).

## §7. Revised acceptance assertions (additions to Addendum 1 §J)

The acceptance bar is unchanged: **234/234**, `npm run build` passes, eslint clean on all changed files. No new test IDs are added; all additions are assertions inside T-4.3-01..05, plus one verification-report requirement.

10. **Level B conditional (T-4.3-01):** with `preferenceOrdered: false` (or omitted — the default), a slash input yields a **provisional preference (Level D)**, not an enforceable lock; with `preferenceOrdered: true`, it yields a Level B lock. The Stage 1 prompt contains the §1.2 ordering sentence (a test asserts the prompt text, guarding the coupling).
11. **Evidence vs authority (verification):** the ledger exposes the Evidence Record separately from Enforceable Locks; Stage 3's consistent `তুই` (with Level B = `তুমি`) is recorded as evidence, **not** a Level C lock.
12. **Level A never downgraded (T-4.3-03):** a contradiction against a Level A rule yields a `level_a_conflict` finding plus an S1 revert of the text; the lock stays Level A. A Level B/C lock contradicted by a Level A rule is marked superseded, not moved to E.
13. **Reordering (T-4.3-03):** the contradicted-pair test (§3.4) — zero pairing-derived findings, no lock, no revert, `pairing_contradicted` recorded. The uncorroborated-pair test — a finding may be emitted carrying `pairing: 'uncorroborated'`, but no lock and no revert. The single-occurrence test — pairing is exact, lock and revert permitted.
14. **Sanitizer fallback (T-4.3-05):** uncertain alignment (counts differ) → a `register_alignment_uncertain` diagnostic is emitted, the candidate is returned **unchanged** (its unrelated improvements preserved), and no whole-paragraph revert occurs. The diagnostic reaches the user as an editorial note and Stage 5 as a finding (§4.1).
15. **Dyad production source (verification):** the verification memo reports the §5.5 coverage table (defect/B-SPEC paragraphs in-repo; Pilot 1 stories where Argon supplies the drafts). A multiple-partner paragraph with no vocative → unattributed, zero findings, zero locks (assertion in T-4.3-03).
16. **Trigger grammar (T-4.3-04):** the §6.3 assertions (literal matching, boundary non-match on `"thievery"`, alternation, metacharacter rejection with fail-closed behavior, no `new RegExp(raw)`).

## §8. What this addendum changes (exact list)

| Source | Change |
|---|---|
| Addendum 1 §C.2, Level B row | **Amended:** Level B is enforceable only for Stage 1 outputs produced under the amended contract (§1). Otherwise provisional (Level D). |
| Addendum 1 §C.2, Level C row | **Amended:** the "no Level A/B contradiction" condition is now enforced by the Evidence Record / Enforceable Locks split (§2.2). |
| Addendum 1 §C.4, "Stage 3 consistency as Level C" | **Corrected:** Stage 3's consistent `তুই` (with Level B = `তুমি`) is Evidence Record entries, not a Level C lock (§2.2). |
| Addendum 1 §C.5 | **Superseded:** replaced by the lock transition table (§2.3). Level A is never downgraded. |
| Plan §5.8 S1 fallback + Addendum 1 §A.2 fallback | **Superseded:** whole-paragraph revert replaced by flag-only behavior (§4.1). |
| Addendum 1 §B | **Amended:** trigger grammar defined (§6); validation at rule construction; no unrestricted regex. |
| Addendum 1 §D | **Amended:** continuity attribution added as a production source, validation-only (§5.2(3)); multiple-partner ambiguity rule added (§5.3); `options.dyad` production rule added (§5.4). |
| Addendum 1 §D.3 (pairing) | **Amended:** corroboration grading added — exact / corroborated / contradicted / uncorroborated (§3.2); lock and auto-revert require exact or corroborated pairing (§3.3). |
| Plan §5.9 item 1 | **Amended:** the Stage 1 prompt gains the §1.2 preference-ordering sentence alongside the already-planned prompt change. |
| Plan §5.2 normalizer | **Amended:** gains the `preferenceOrdered` option, default `false` (fail-closed) (§1.3). |
| T-4.3-01 | **Amended:** `preferenceOrdered` false → provisional assertion; prompt-contains-ordering-sentence test (§7.10). |
| T-4.3-03 | **Amended:** reordered-pair, uncorroborated-pair, single-occurrence-exactness, multiple-partner-ambiguity, and `level_a_conflict` assertions (§7.12–13, §7.15). |
| T-4.3-04 | **Amended:** trigger-grammar assertions (§6.3, §7.16). |
| T-4.3-05 | **Amended:** uncertain-alignment flag-only assertion (§7.14). |
| Plan §8 / Addendum 1 §J | **Amended:** assertions §7.10–§7.16 added; suite stays 234/234; no new test IDs. |
| Everything else | **Unchanged.** Scope (D-04/D-05/D-06/D-23), test inventory (T-4.3-01..05), B-SPEC (3P+3N), fail-before evidence, scope boundaries, homograph guard, and the authorization requirement all stand. |

## §9. Remaining trade-offs and open points

1. **Continuity attribution is the one judgment call.** It is the most heuristic element in the design: "the same exchange continues" is inferred from adjacency, no scene break, and no competing candidate. It is deliberately restricted to validation-only (flag, never lock, never auto-revert), so a wrong inference costs a human review, not a wrong rewrite. If ChatGPT prefers **no** continuity attribution at all, D-05's production coverage shrinks to textually-attributed paragraphs only, and the D-05 fix becomes test-only in production — that is the honest consequence, stated here for the reviewer to decide.
2. **The coverage measurement has no pass/fail threshold.** It is a measurement (§5.5), not a gate. If the measured coverage turns out low (much dialogue unattributed), that is a finding about the milestone's real-world reach, not a failed test — and it would be the basis for a follow-up, not a reason to silently lower the bar.
3. **The `preferenceOrdered` coupling is real.** A boolean at the normalizer call site must stay in sync with a sentence in the Stage 1 prompt. The prompt-content test guards the coupling, but it is a coupling — the alternative (a `contractVersion` field threaded through `StoryContextProfile` and `TranslationProject`) was judged heavier surface for the same guarantee, and is recorded here as the rejected alternative.
4. **Uncorroborated flagging can produce false positives.** A flag resting on an uncorroborated pairing may be wrong if the quotes were in fact reordered. The finding is explicitly marked `pairing: 'uncorroborated'` so the reviewer knows, and no automatic action follows from it. The error direction is deliberate: a flagged human review costs less than a silently missed register error — but the mark must be honored by the UI/report, not stripped.

---

*Addendum 2 prepared 2026-11-14 by Muse (project lead), in response to ChatGPT's second review. It revises the PPH-4.3 Implementation Plan and Addendum 1; both are preserved unchanged. No implementation is authorized by this addendum; implementation still requires the owner's explicit authorization after ChatGPT independently reviews this addendum. ChatGPT's stated position: once these points are settled, it would be comfortable reviewing the implementation authorization request rather than continuing to expand the design.*
