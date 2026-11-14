# PPH-4.3 Implementation Note — Correction (fallback provenance)

**Date:** 2026-11-14
**Corrects:** `GolpoTranslate-PPH4.3-Implementation-Note-20261114.md`, §2.2 (the `options.dyad` fallback rule); and clarifies `GolpoTranslate-PPH4.3-Plan-Addendum-2-20261114.md` (Addendum 2), §5.4, against that rule.
**Status:** PLANNING ONLY — NOT AUTHORIZED. This is a short correction, not another addendum and not a redesign. It does not authorize implementation, and it modifies no application code, tests, prompts, configuration, manuscripts, or frozen artifacts. The plan, Addendum 1, Addendum 2, Addendum 3, the Addendum 3 Correction, and the Implementation Note are preserved unchanged; the clarification in this note governs where it conflicts.
**Prepared by:** Muse (project lead), in response to ChatGPT's sixth review of the PPH-4.3 authorization package (substantially accepted; one final clarification required before recommending owner authorization).

## 1. The conflict being corrected

Addendum 2 §5.4 restricts production dyads to ledger and continuity sources: in production, `options.dyad` is supplied only by the ledger match or by continuity attribution — never guessed. The Implementation Note §2.2 then allows the `options.dyad` fallback to carry a caller-stated source, without restricting which source the caller may claim. A caller could therefore label a fallback dyad `source: 'textual'` when the occurrence's own text does not establish the attribution — laundering a guess (or a continuity/ledger attribution) into the strongest source, and unlocking lock creation and automatic repair on a false premise.

**Principle:** a fallback's provenance claim is only as strong as what the caller can actually establish. The strongest source (`textual`) is never assertable — it is only derivable from the occurrence's own text.

## 2. The clarification (exact)

**A fallback cannot claim `source: 'textual'`.** A fallback dyad may claim only the two sources the production pipeline can actually supply a dyad from (Addendum 2 §5.4):

- **Permitted fallback sources:** `'ledger'` and `'continuity'` only.
- **`'textual'` is never a fallback source.** Textual attribution is derived from the occurrence's own text by the attribution step (Addendum 1 §D.2/D.3) — a dialogue tag, narrative clause, or vocative in that occurrence's own text. It is never asserted by the caller. If the caller believes the attribution is textual, the correct action is to let the attribution step derive it from the text; if the text does not establish it, the claim is false.
- **"Unless the occurrence's own text independently establishes that attribution"** means: the textual evidence in the occurrence's own text establishes the dyad without relying on the fallback. In that case the fallback is not needed for that occurrence at all — the precedence rule (Implementation Note §2.2) already derives the source as `textual` from the text, and the fallback's claim is irrelevant. A fallback claim of `'textual'` therefore never changes an occurrence's source: either the text establishes it (source is `textual` by derivation) or it does not (the fallback claim is invalid).

**Fail-closed handling of a falsely labeled textual fallback.** If a fallback dyad arrives claiming `source: 'textual'`, the implementation must **not** accept it at face value and must **not** downgrade it to `continuity` (that would still use the dyad for findings on the strength of a false provenance claim). Instead: the dyad is **rejected entirely** — the occurrence is treated as **unattributed** (no validation, no lock, no repair) — and a diagnostic `invalid_fallback_source` is recorded. The dyad's correctness is unverified once its provenance claim is false, so no authority of any kind is granted on its basis.

**Verification of `ledger` claims (where the ledger is available).** A fallback claiming `source: 'ledger'` is verifiable: the ledger either holds a unique enforceable lock for exactly that dyad or it does not. Where the ledger is available at the call site, the implementation must verify the claim; on mismatch the dyad is rejected the same way (unattributed + `invalid_fallback_source` diagnostic). A `continuity` claim is accepted as stated — the pipeline component supplying it is responsible for having applied the per-occurrence continuity conditions (Addendum 3 §4.1) — because the lint call site does not necessarily hold the preceding paragraph needed to re-verify it.

## 3. Fail-closed test (added to T-4.3-03; no new test ID)

Four cases, all on a paragraph whose occurrence has **no** tag or vocative in its own text (so textual attribution is impossible), except case F3:

- **F1 — falsely labeled textual fallback.** `options.dyad` claims `{speaker, addressee, source: 'textual'}`. Assertions: the lint returns **zero** register findings from that dyad; **no** lock is created; the sanitizer leaves the paragraph unchanged; an `invalid_fallback_source` diagnostic is recorded.
- **F2 — continuity fallback (control).** The same paragraph, `options.dyad` claims `source: 'continuity'`. Assertions: a finding **is** permitted (validation-only); **no** lock is created; **no** repair occurs.
- **F3 — textual derivation (control).** The same paragraph shape, but the occurrence **does** carry a vocative establishing the dyad, and the caller also supplies the dyad (claiming `source: 'textual'`). Assertions: a finding is permitted, and the finding's `attributionSource` is `'textual'` — **derived from the text**, not from the fallback claim. (This pins the "independently establishes" clause: the fallback claim adds nothing.)
- **F4 — ledger claim verification.** `options.dyad` claims `source: 'ledger'` for a dyad with **no** lock in the ledger. Assertions: **zero** findings, **no** lock, paragraph unchanged, `invalid_fallback_source` recorded. Control: the same claim for a dyad **with** a unique enforceable lock → finding permitted, source `'ledger'`.

## 4. What this correction changes (exact list)

| Source | Change |
|---|---|
| Implementation Note §2.2 (fallback rule) | **Amended:** permitted fallback sources are `'ledger'` and `'continuity'` only; a fallback claiming `'textual'` is rejected (unattributed + `invalid_fallback_source` diagnostic); a `ledger` claim is verified against the ledger where available (§2). |
| Addendum 2 §5.4 | **Clarified, not changed:** production dyads are ledger/continuity; this correction reconciles it with the Note by stating the fallback may only claim those two sources (§2). |
| Authorization DRAFT §3 (summary of clarification B) | **Read as amended by this correction.** When the authorization is finalized, this correction is added to the governing-documents list in DRAFT §2, and the §3 summary is read with the fallback-source restriction in §2 above. |
| T-4.3-03 | **Amended:** fail-closed test cases F1–F4 added (§3). |
| Everything else | **Unchanged.** The acceptance bar stays 234/234; no new test IDs are added. |

---

*Correction prepared 2026-11-14 by Muse (project lead), in response to ChatGPT's sixth review. It corrects the Implementation Note §2.2 and clarifies Addendum 2 §5.4. The plan, Addendum 1, Addendum 2, Addendum 3, the Addendum 3 Correction, the Implementation Note, and the Authorization DRAFT are preserved unchanged. No implementation is authorized by this correction; implementation still requires the owner's explicit authorization, on the authorization package as amended by this correction. ChatGPT's stated position: after this clarification, it expects the package to be ready for the owner's decision without another general planning round.*
