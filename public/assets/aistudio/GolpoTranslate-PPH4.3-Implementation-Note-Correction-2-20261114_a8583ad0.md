# PPH-4.3 Implementation Note — Correction 2 (provenance from trusted mechanisms only)

**Date:** 2026-11-14
**Corrects:** `GolpoTranslate-PPH4.3-Implementation-Note-Correction-20261114.md` (Implementation Note Correction), §2 — specifically its "where the ledger is available" qualifier and its "continuity claim is accepted as stated" rule.
**Status:** PLANNING ONLY — NOT AUTHORIZED. This is a short correction, not another addendum, milestone, or redesign. It does not authorize implementation, and it modifies no application code, tests, prompts, configuration, manuscripts, or frozen artifacts. The plan, Addendum 1, Addendum 2, Addendum 3, the Addendum 3 Correction, the Implementation Note, the Implementation Note Correction, and the Authorization DRAFT are preserved unchanged; the safeguard in this note governs where it conflicts.
**Prepared by:** Muse (project lead), in response to ChatGPT's seventh review of the PPH-4.3 authorization package (fallback provenance correction accepted; one final implementation safeguard required before recommending owner authorization).

## 1. The gap being closed

The Implementation Note Correction (§2) permits a fallback dyad to claim `source: 'ledger'` or `source: 'continuity'`, and verifies a `ledger` claim against the ledger only "where the ledger is available at the call site" — while a `continuity` claim is "accepted as stated" because the lint call site may not hold the preceding paragraph. Both are trust-based acceptances: a caller could set `options.dyad.source` to either value, and the claim would be accepted without the system itself establishing it. Provenance must be established by the trusted internal attribution mechanisms, never by a caller's assertion.

**General rule:** `options.dyad.source` is a *claim to be verified*, not a fact. Every source is established by its own mechanism:

| Source | Established by (trusted internal mechanism) |
|---|---|
| `textual` | The attribution step reading the occurrence's own text (dialogue tag, narrative clause, or vocative). Never assertable by the caller (Implementation Note Correction §2). |
| `ledger` | The attribution step's own ledger lookup, run against the rules/locks supplied to that call, returning a unique enforceable match for the claimed dyad. |
| `continuity` | The trusted continuity resolver, run on the paragraph and its preceding context, returning the claimed dyad for that occurrence. |

## 2. The safeguard (exact)

**Ledger provenance.** A fallback claiming `source: 'ledger'` is accepted only when the attribution step's own ledger lookup — performed against the rules/locks supplied to that same call — returns a **unique enforceable match** for the claimed dyad. The "where the ledger is available" qualifier from the Implementation Note Correction is **removed**: there is no path on which a `ledger` claim is accepted without the lookup running. The rules/locks are inputs to the lint call itself, so the lookup is always runnable at the call site; if the supplied rules/locks contain no enforceable lock for the dyad (or more than one matching dyad, i.e. the match is not unique), the claim is not established and the dyad is rejected (unattributed + `invalid_fallback_source` diagnostic).

**Continuity provenance.** A fallback claiming `source: 'continuity'` is accepted only when the **trusted continuity resolver** — the component that applies the per-occurrence continuity conditions (Addendum 3 §4.1) — run on the paragraph and its preceding context, returns the claimed dyad for that occurrence. The "accepted as stated" rule from the Implementation Note Correction is **replaced**: a continuity claim is never accepted on the caller's word alone. To make the resolver runnable, the attribution step must receive the preceding paragraph (or equivalent preceding context) as an input whenever continuity attribution is in play — e.g. an `options.previousParagraph` input to the attribution step. If that input is absent, the resolver cannot run and the claim **cannot be established** → the dyad is rejected (unattributed + `invalid_fallback_source` diagnostic). The preceding context exists at every production call site (the Stage 4 window loop holds the preceding paragraphs; the Stage 5 merge holds the full paragraphs array), so supplying it is a call-site requirement, not a new data dependency.

**Fail-closed rule (complete).** If provenance cannot be established for a claimed source — the ledger lookup finds no unique enforceable match, the continuity resolver cannot run (no preceding context) or returns a different dyad, or the source is `'textual'` in a fallback (already rejected) — the dyad is **rejected entirely** (unattributed + `invalid_fallback_source` diagnostic). No authority of any kind is granted on an unverified provenance claim.

## 3. New test assertions (added to T-4.3-03; no new test ID)

F1–F4 (Implementation Note Correction §3) stand. F4's rejection case is now **unconditional** (the "where available" qualifier is removed). New cases:

- **G1 — continuity claim contradicted by the resolver.** A fallback claims `source: 'continuity'` for a dyad, but the continuity resolver — run on the paragraph and its preceding context — does not return that dyad for the occurrence (e.g. the preceding paragraph was attributed to a different dyad, or a scene break separates them). Assertions: **zero** findings, **no** lock, paragraph unchanged, `invalid_fallback_source` recorded.
- **G2 — continuity claim without preceding context.** A fallback claims `source: 'continuity'` but no preceding paragraph/context is supplied to the attribution step. Assertions: the resolver cannot run → the dyad is **rejected** (unattributed + `invalid_fallback_source` diagnostic); zero findings, no lock, no repair.
- **G3 — verified continuity (control).** The same setup as G1, but the resolver **does** return the claimed dyad (preceding paragraph attributed to the same dyad, no scene break, no competing candidate). Assertions: a finding **is** permitted (validation-only); **no** lock is created; **no** repair occurs. (This shows the mechanism works when the provenance is genuine.)

## 4. What this correction changes (exact list)

| Source | Change |
|---|---|
| Implementation Note Correction §2 | **Amended:** the `ledger` verification is now unconditional (the "where the ledger is available" qualifier is removed); the `continuity` "accepted as stated" rule is replaced by resolver-backed verification (§2). |
| Implementation Note §2.2 (fallback rule) | **Amended:** `options.dyad.source` is a claim to be verified by the trusted mechanisms, not a fact (§2). |
| Authorization DRAFT §2 (governing documents) | **Read as amended:** when the authorization is finalized, this correction is added to the governing-documents list, and the §3 summary of clarification B is read with the safeguard in §2 above. |
| T-4.3-03 | **Amended:** assertions §5.28–§5.30 added (F4 unconditional; cases G1–G3) (§3). |
| Everything else | **Unchanged.** The acceptance bar stays **234/234**; no new test IDs; no new milestone; no broad redesign; all existing scope restrictions stand. |

---

*Correction 2 prepared 2026-11-14 by Muse (project lead), in response to ChatGPT's seventh review. It corrects the Implementation Note Correction §2. The plan, Addendum 1, Addendum 2, Addendum 3, the Addendum 3 Correction, the Implementation Note, the Implementation Note Correction, and the Authorization DRAFT are preserved unchanged. No implementation is authorized by this correction; implementation still requires the owner's explicit authorization, on the authorization package as amended by this correction. ChatGPT's stated position: after this safeguard, it considers the PPH-4.3 design ready for the owner's authorization decision.*
