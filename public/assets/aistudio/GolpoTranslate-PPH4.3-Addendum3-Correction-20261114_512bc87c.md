# PPH-4.3 Addendum 3 — Correction (attribution-source provenance; attribution ≠ authority)

**Date:** 2026-11-14
**Corrects:** `GolpoTranslate-PPH4.3-Plan-Addendum-3-20261114.md` (Addendum 3), §2.2/§2.3 and acceptance assertion §7.18; and `GolpoTranslate-PPH4.3-Plan-Addendum-2-20261114.md` (Addendum 2), §5.2(3), as noted below.
**Status:** PLANNING ONLY — NOT AUTHORIZED. This is a short correction to the implementation acceptance criteria, not another addendum and not a redesign. It does not authorize implementation, and it modifies no application code, tests, prompts, configuration, manuscripts, or frozen artifacts. The plan, Addendum 1, Addendum 2, and Addendum 3 are preserved unchanged; all corrections live in this note.
**Prepared by:** Muse (project lead), in response to ChatGPT's fourth review of the PPH-4.3 plan addenda (Addendum 3 substantially accepted; design ready for authorization review subject to these two implementation clarifications).

## 1. The conflict being corrected

Addendum 2 §5.2(3) restricts continuity-derived dyads to validation only: they may produce findings, but cannot create locks, serve as ledger evidence, or trigger automatic repairs. Addendum 3 §2.2 then says a caller-supplied dyad can establish both endpoints of a multi-occurrence pairing, and §2.3 permits findings, locks, and repairs when both endpoints are established. A caller-supplied dyad can originate from continuity attribution (Addendum 2 §5.2(3)). Without preserving the dyad's origin, the corroboration rule could accidentally grant a continuity guess more authority than intended. The same conflation appears in acceptance assertion §7.18, which says both endpoints permit "a finding, lock, and repair" — as if attribution confidence alone conferred lock authority. It does not.

## 2. Correction A: carry the attribution source alongside the dyad

Every dyad supplied to the lint, the sanitizer, or the ledger — whether via `options.dyad` or derived internally — carries its attribution source:

```ts
type AttributionSource = 'textual' | 'ledger' | 'continuity';
```

- `'textual'` — established by a dialogue tag, narrative clause, or vocative in the paragraph's own text (Addendum 1 §D.2/D.3).
- `'ledger'` — supplied by a unique ledger match (Addendum 2 §5.2(2), as amended by Addendum 3 §4.2).
- `'continuity'` — supplied by continuity attribution (Addendum 2 §5.2(3), as amended by Addendum 3 §4.1, per occurrence).

**The `options.dyad` parameter is extended** (Addendum 1 §5.4 amended):

```ts
options?: {
  characters?: ReadonlyArray<CharacterMemoryItem>;
  dyad?: { speaker: string; addressee: string; source: AttributionSource }; // source is REQUIRED
}
```

The caller must state the source; the type requires it. A dyad whose source is missing or unknown at runtime is treated as **unattributed** (no validation, no lock, no repair) plus a diagnostic — fail-closed. (In tests, the dyad's `source` is how the test states which production source its dyad stands in for, per Addendum 2 §5.4.)

**Effective source per occurrence.** If several mechanisms establish the same dyad for one occurrence, the effective source is the strongest: `textual` > `ledger` > `continuity`. Continuity is the source only when no stronger mechanism establishes the dyad for that occurrence. The source is carried per occurrence, like continuity itself.

**Authority rules by source:**

| Source | May produce findings | May create locks | May serve as ledger evidence | May trigger auto-repair (S1/S2) |
|---|---|---|---|---|
| `textual` | Yes | Yes (subject to §3) | Yes (counts toward Level C) | Yes, when an enforceable lock exists |
| `ledger` | Yes | Yes (subject to §3) | Yes (counts toward Level C) | Yes, when an enforceable lock exists |
| `continuity` | Yes | **No, under all circumstances** | **No** | **No, under all circumstances** |

A continuity-derived dyad remains validation-only **even when both endpoints are known and even when the register is symmetric**. The symmetric exception (Addendum 3 §2.2) permits *validation* using a caller-supplied dyad; it does not change the source rules — a continuity-derived symmetric dyad permits findings, never lock creation or repair.

**Evidence Record entries carry the source.** Each observation in the Evidence Record records its attribution source. Continuity-sourced observations are recorded (as the basis of findings) but are marked ineligible for Level C counting: the ≥2-independent-observations threshold counts only `textual` and `ledger` observations.

## 3. Correction B: attribution confidence is not lock authority

Attribution and authority are two independent gates, and both must pass for their respective actions:

- **Gate 1 — attribution.** Is the occurrence attributed to a dyad, and how confidently (`exact` / `corroborated` / `uncorroborated` / `partial`)? This determines whether a register finding can be emitted and whether the occurrence can be validated. Both endpoints established (Addendum 3 §2.2) passes Gate 1.
- **Gate 2 — authority.** Is there an enforceable lock (Level A, B, or C) for that dyad? This determines whether a lock can be created and whether an auto-repair can run. Gate 1 says nothing about Gate 2.

Consequences, stated explicitly:

- A corroborated attribution (Gate 1 passed) permits a **finding**. It does **not** by itself create a lock. Lock creation must independently satisfy the Level A/B/C authority requirements (Addendum 1 §C, as amended by Addenda 2–3).
- **One correctly attributed Stage 3 occurrence does not create a Level C lock.** It is one observation in the Evidence Record. Level C requires at least two independent observations and no contradictory Level A/B source.
- **Automatic repair requires both gates:** an existing enforceable lock (Gate 2) **and** an eligible attribution source (Gate 1 with source `textual` or `ledger` — never `continuity`). The sanitizer receives the attribution source per occurrence (produced by the same attribution step the lint uses) and attempts a repair only for occurrences satisfying both.
- **Continuity attribution remains validation-only under all circumstances**, including when both endpoints are known and including when the rule is symmetric.

## 4. Exact replacement wording

**Addendum 3 §7.18 is replaced in full by:**

> **Both endpoints (T-4.3-03):** both endpoints established permits a corroborated attribution and a register finding. Lock creation must independently satisfy the applicable Level A/B/C authority requirements. Automatic repair requires an existing enforceable lock and an eligible attribution source. Continuity attribution remains validation-only under all circumstances.

**Addendum 3 §2.3's "Both endpoints" bullet is replaced in full by:**

> **Both endpoints.** Matching tags (speaker) + matching vocatives (addressee) → corroborated attribution → a register finding is permitted. Lock creation and automatic repair are governed separately by §3 of the Addendum 3 Correction (attribution ≠ authority) and require an enforceable lock plus an eligible attribution source.

No other wording in Addendum 3 §2.2/§2.3 changes. The symmetric-dyad exception stands as written, subject to the source rules in §2 above.

## 5. New acceptance assertions (added; no new test IDs)

24. **Source provenance (T-4.3-03):** a dyad object passed without a `source` is treated as unattributed (zero findings, zero locks, diagnostic recorded). A `source: 'continuity'` dyad is carried through the lint and the sanitizer unchanged (asserted on the finding's `attributionSource` field).
25. **Continuity stays validation-only (T-4.3-02, integration):** a paragraph attributed only via continuity, with an applicable enforceable lock present and a register violation in the text → the lint emits a finding, but the sanitizer does **not** repair the paragraph and no lock is created from the observation.
26. **One observation is not a lock (T-4.3-03):** a single correctly attributed Stage 3 occurrence of `তুই` adds one entry to the Evidence Record and **zero** entries to Enforceable Locks.
27. **Two gates (T-4.3-05):** the sanitizer repairs an occurrence only when an enforceable lock exists for its dyad **and** its attribution source is `textual` or `ledger`; a `continuity`-sourced occurrence with an enforceable lock present is left unrepaired (finding emitted instead).

The acceptance bar is unchanged: **234/234**, `npm run build` passes, eslint clean on all changed files. The suite stays 234/234; no new test IDs are added.

## 6. What this correction changes (exact list)

| Source | Change |
|---|---|
| Addendum 3 §2.2/§2.3 + §7.18 | **Corrected:** replaced by the wording in §4 above; attribution and authority are separate gates (§3). |
| Addendum 1 §5.4 `options.dyad` | **Amended:** gains required `source: AttributionSource` (§2). |
| `DirectedPronounFinding` | **Amended:** gains `attributionSource: AttributionSource` (§2). |
| Addendum 2 §5.2(3) (continuity) | **Clarified, not changed:** validation-only under all circumstances, now enforced by the carried source (§2). |
| Evidence Record | **Amended:** entries carry their attribution source; only `textual`/`ledger` observations count toward Level C (§2). |
| `sanitizeStage4EditedParagraph` | **Amended:** receives the attribution source per occurrence; repairs only `textual`/`ledger` occurrences under an enforceable lock (§3). |
| T-4.3-02, T-4.3-03, T-4.3-05 | **Amended:** assertions §5.24–§5.27 added. |
| Everything else | **Unchanged.** |

---

*Correction prepared 2026-11-14 by Muse (project lead), in response to ChatGPT's fourth review. It corrects Addendum 3 §2.2/§2.3 and §7.18 and clarifies Addendum 2 §5.2(3). The plan, Addendum 1, Addendum 2, and Addendum 3 are preserved unchanged. No implementation is authorized by this correction; implementation still requires the owner's explicit authorization after ChatGPT reviews this correction. ChatGPT's stated position: after this narrow clarification, it would be comfortable reviewing the implementation authorization request, and the planning phase should move forward rather than keep expanding.*
