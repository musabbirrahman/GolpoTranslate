# GolpoTranslate PPH-4.3 — Implementation Note (lock formation vs enforcement; per-occurrence source)

**Date:** 2026-11-14
**Clarifies:** the Addendum 3 Correction (`GolpoTranslate-PPH4.3-Addendum3-Correction-20261114.md`), §3 (Gate 2), and Addendum 2 (`GolpoTranslate-PPH4.3-Plan-Addendum-2-20261114.md`), §5.2(2) (ledger attribution).
**Status:** PLANNING ONLY — NOT AUTHORIZED. This is a short implementation note preserved alongside the plan and addenda, per ChatGPT's fifth review (which accepted the correction and requested these two clarifications before the implementation-authorization review). It does not authorize implementation, and it modifies no application code, tests, prompts, configuration, manuscripts, or frozen artifacts. The plan, Addendum 1, Addendum 2, Addendum 3, and the Addendum 3 Correction are preserved unchanged; the clarifications in this note govern where they conflict.
**Prepared by:** Muse (project lead), in response to ChatGPT's fifth review of the PPH-4.3 plan addenda.

## §1. Lock formation and lock enforcement are separate gates

### 1.1 The conflation being corrected

The Addendum 3 Correction §3 defines Gate 2 as "Is there an enforceable lock (Level A, B, or C) for that dyad?" and says it determines both whether a lock can be created and whether automatic repair can run. Those are different operations, and the wording as written makes Level C creation circular: no lock exists, so Gate 2 fails, so the system cannot create the lock that would make Gate 2 pass. Gate 2 is hereby split into two sub-gates.

### 1.2 Gate 2a — lock formation (creation and promotion)

Lock formation does **not** require a pre-existing enforceable lock. A new Level C lock is formed (or a provisional Level D observation is promoted to Level C) when **all** of these hold:

1. **Threshold.** At least two independent observations of the same register for the dyad (Addendum 1 §C.2, Level C).
2. **No contradiction.** No Level A or Level B source contradicts the value.
3. **Independence (see §1.4).** The observations counted toward the threshold are genuinely independent of the lock being formed.
4. **Recorded.** Each counted observation is recorded in the Evidence Record with its paragraph/window provenance and its attribution source.

A lock formed under Gate 2a is enforceable from the point specified in §1.3. Formation never requires Gate 2b to have passed first — that is the resolution of the circularity.

### 1.3 Gate 2b — lock enforcement (automatic repair)

Automatic repair (Rules 4.3-S1/S2) requires **both**:

1. An **already-existing** enforceable lock (Level A, B, or C) for the dyad, **and**
2. An **eligible attribution source** for the occurrence being repaired (`textual` or `ledger` — never `continuity`, per the Addendum 3 Correction §2).

**When a newly formed lock takes effect.** Locks are formed at two points, and the timing differs:

- **Chapter ledger** (built from `priorTranslatedPairs` before Stage 4 starts, Addendum 1 §5.5): locks formed here are enforceable from **Window 1** of Stage 4.
- **Stage 4 cross-window ledger** (updated between windows, plan §5.7): a lock formed during Window N becomes enforceable starting with **Window N+1**. The ledger is updated between windows, not within a window — so a lock formed from Window N's observations does not retroactively repair paragraphs already processed in Window N. (Formation feeds prompt guidance for subsequent windows immediately; enforcement waits for the next window.)

### 1.4 Which observations count: independence rules

**Formation and promotion (D → C, or a new C lock) count only `textual`-sourced observations.** The reasoning is non-circularity: a `ledger` attribution is defined (Addendum 2 §5.2(2)) as a match to a dyad with an *existing* enforceable lock — so a `ledger`-sourced observation about dyad D necessarily presupposes D's lock exists. Counting it toward forming D's lock would use the lock to justify itself. `continuity`-sourced observations never count (already established by the Addendum 3 Correction §2). The chapter ledger's formation and the cross-window ledger's formation therefore both use `textual` observations only; `ledger`-sourced observations about the same dyad are recorded in the Evidence Record as confirmation that the lock is being followed, but they do not count toward formation or promotion.

**Contradiction (toward Level E) counts `textual` and `ledger` observations.** The asymmetry is deliberate: for formation, the attribution method matters because the observation is being used to *justify* the lock; for contradiction, the register disagreement is in the text itself — the attribution method does not manufacture it. A `ledger`-attributed paragraph whose Bangla register contradicts the lock is genuine counter-evidence (the names matched the dyad; the register did not). `continuity`-sourced observations never count toward contradiction either (a continuity guess cannot suspend a lock). The ≥2-observation threshold for demotion still applies (Addendum 2 §2.3).

**Summary table:**

| Purpose | Counts `textual` | Counts `ledger` (same dyad) | Counts `continuity` |
|---|---|---|---|
| Formation / promotion to Level C | Yes | **No** (presupposes the lock) | No |
| Contradiction toward Level E | Yes | Yes (disagreement is in the text) | No |
| Confirmation that a lock holds | Yes (recorded) | Yes (recorded) | Recorded as a finding's basis only |

## §2. The resolved occurrence-level attribution is authoritative; `options.dyad` is a fallback

### 2.1 The problem being corrected

The Addendum 3 Correction defines `options.dyad` with a single `source` field for the paragraph. A paragraph can contain multiple dialogue occurrences with different sources — one textually attributed, another attributable only through continuity. A single paragraph-level source cannot accurately represent both, and the paragraph-level input must not overwrite the different sources established for individual occurrences.

### 2.2 The rule

**The resolved occurrence-level attribution is authoritative.** The implementation must resolve attribution per occurrence (Addendum 1 §D, as amended) and carry each occurrence's `attributionSource` with it. `options.dyad` remains an input, but only as a **fallback**: it supplies a dyad (with its stated source) for an occurrence that the text, the ledger, and continuity cannot attribute. It must **never overwrite** a source established for an individual occurrence.

Per-occurrence precedence (strongest first):

1. **Textual** — established from the occurrence's own text (dialogue tag, narrative clause, or vocative).
2. **Ledger** — a unique ledger match for the occurrence.
3. **Continuity** — the per-occurrence continuity conditions (Addendum 3 §4.1).
4. **`options.dyad` fallback** — the caller's stated dyad and source, used only when (1)–(3) yield nothing for that occurrence.

The lint returns findings with a per-occurrence `attributionSource`; the sanitizer consumes per-occurrence sources (never the paragraph-level input) when deciding whether a repair is permitted. If `options.dyad` states source `textual` for the paragraph but occurrence 2 is attributable only through continuity, occurrence 2's effective source is `continuity` (validation-only), regardless of the paragraph-level input. Conversely, if `options.dyad` states `continuity` but occurrence 1 is textually attributed, occurrence 1's source is `textual`.

### 2.3 Integration assertion (added to revised T-4.3-02; supporting assertion in T-4.3-05)

A paragraph in Window 2 contains two dialogue occurrences under an existing enforceable lock (Level B, Zoya ↔ Tania = `তুমি`, from the normalizer with the contract marker):

- **Occurrence 1** is textually attributed (vocative `", তানিয়া"`) and violates the lock (`তুই`, e.g. `"বাটিটা দে তো, তানিয়া।"`).
- **Occurrence 2** is attributable only through continuity (no tag, no vocative in its own text; the preceding paragraph in the same window was attributed to Zoya ↔ Tania) and violates the lock (`তুই`, e.g. `"তোর কাজটা শেষ কর।"`).
- The stub executor returns the draft unchanged for Window 2.

Assertions: the final assembled paragraph has **occurrence 1 repaired to `তুমি`** and **occurrence 2 unchanged** (still `তুই`); a finding is emitted on occurrence 2; no lock is created from occurrence 2's observation. This demonstrates that the source restriction works in the actual pipeline — in the real window sequence with the real sanitizer — not merely in isolated unit tests. (The supporting assertion in T-4.3-05 runs the same mixed-source paragraph through `sanitizeStage4EditedParagraph` directly.)

## §3. What this note changes (exact list)

| Source | Change |
|---|---|
| Addendum 3 Correction §3 (Gate 2) | **Clarified:** split into Gate 2a (formation, no pre-existing lock required) and Gate 2b (enforcement, existing lock + eligible source required) (§1.2–§1.3). |
| Addendum 2 §5.2(2) (ledger attribution) | **Clarified:** `ledger`-sourced observations about the same dyad do not count toward forming or upgrading that lock (§1.4). |
| Addendum 1 §5.4 `options.dyad` | **Clarified:** input/fallback only; never overwrites per-occurrence sources (§2.2). |
| Addendum 1 §5.7 / plan §5.7 (ledger update) | **Clarified:** locks formed during a window take effect from the next window; chapter-ledger locks take effect from Window 1 (§1.3). |
| Revised T-4.3-02 | **Amended:** mixed-source integration assertion added (§2.3). |
| T-4.3-05 | **Amended:** mixed-source sanitizer assertion added (§2.3). |
| Everything else | **Unchanged.** |

## §4. What does NOT change

- The two-gate model (attribution vs authority) stands; this note splits Gate 2 internally, it does not add a third gate.
- Continuity remains validation-only under all circumstances.
- A single observation cannot create Level C; continuity observations never count toward Level C.
- Missing attribution provenance fails closed.
- The 234-test target is unchanged; no new test IDs are added (the §2.3 assertions live inside T-4.3-02 and T-4.3-05).

---

*Implementation note prepared 2026-11-14 by Muse (project lead), in response to ChatGPT's fifth review. It clarifies the Addendum 3 Correction §3 and Addendum 2 §5.2(2). The plan, Addendum 1, Addendum 2, Addendum 3, and the Addendum 3 Correction are preserved unchanged. No implementation is authorized by this note; implementation still requires the owner's explicit authorization, on the authorization package that incorporates this note.*
