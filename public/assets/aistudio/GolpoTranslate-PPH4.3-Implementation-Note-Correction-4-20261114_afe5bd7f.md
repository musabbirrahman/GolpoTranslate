# PPH-4.3 Implementation Note — Correction 4 (same-chapter indexing invariant)

**Date:** 2026-11-14
**Corrects:** `GolpoTranslate-PPH4.3-Implementation-Note-Correction-3-20261114.md` (Implementation Note Correction 3), §2 — specifically "the actual ordered manuscript/window sequence", which did not state that the sequence is a *single chapter's* sequence, nor what happens when the sequence's indices cannot be trusted.
**Status:** PLANNING ONLY — NOT AUTHORIZED. This is a short correction, not another addendum, milestone, or redesign. It does not authorize implementation, and it modifies no application code, tests, prompts, configuration, manuscripts, or frozen artifacts. The plan, Addendum 1, Addendum 2, Addendum 3, the Addendum 3 Correction, the Implementation Note, the Implementation Note Correction, Correction 2, Correction 3, and the Authorization DRAFT are preserved unchanged; the invariant in this note governs where it conflicts.
**Prepared by:** Muse (project lead), in response to ChatGPT's ninth review of the PPH-4.3 authorization package (Correction 3 accepted; one final indexing invariant required before recommending owner authorization).

## 1. The gap being closed

Correction 3 requires the resolver's preceding paragraph to come from "the actual ordered manuscript/window sequence", derived by index. It does not state that the sequence must be a **single chapter's** sequence, nor does it say what the implementation must do when the sequence's indices cannot be trusted. The risk is concrete: `ParagraphPair.index` is 0-based **per chapter** (chunker.ts assigns indices within one chapter's parse; Stage 4's window splitter preserves "exact 0-based chapter-global paragraph indices", gemini-service.ts:2357–2358), and the Stage 5 merge builds `paragraphByIndex` keyed by `p.index` (terminology.ts:4947). If Stage 5 ever received a concatenated multi-chapter array, the second chapter's index 0 would silently overwrite the first's in that map, and an index−1 lookup by array position would cross a chapter boundary and select an unintended predecessor — a paragraph from another chapter — as the continuity context.

## 2. The guarantee, documented (verified in the code at HEAD, `56fc49f`)

In production today, the Stage 5 input **is** chapter-scoped, by construction at every production call site:

- The three production merge call sites (terminology.ts:8459, :8749, :9110) receive their `paragraphs` through the reconcile functions (`reconcileVerificationReportAfterLocalEdit`, `reconcileStage4ResultWithLatestState`, `reconcileStage5ResultWithLatestState`), whose callers in `components/WorkspaceView.tsx` always pass **one chapter's** array: `:305` (`latestParagraphs: ch.paragraphs`), `:743` (`nextParagraphs`, the current chapter's re-split paragraphs), `:2384` and `:2616` (`latestParagraphs: latestChapter.paragraphs`), `:5285` (`latestParagraphs: newPairs`, the current chapter's pairs).
- The `paragraphs` array is always one `Chapter.paragraphs: ParagraphPair[]` (types.ts:240), and `ParagraphPair.index` is 0-based within that chapter.
- Stage 4 is likewise chapter-scoped: `runLiteraryEditingPass` receives one chapter's paragraphs, and its windows preserve chapter-global indices.

**This guarantee is a convention, not a check.** `MergeVerificationReportParams.paragraphs` (terminology.ts:4899) is a bare `ReadonlyArray<ParagraphPair>` with no chapter identity, and nothing in the type prevents a future caller from concatenating chapters. The invariant below is therefore enforced **structurally**, by validating the sequence, rather than by trusting the convention.

## 3. The invariant (exact)

**The predecessor must belong to the same chapter and authoritative ordered sequence as the current paragraph.** The attribution step validates the sequence **on receipt** (once per lint/merge invocation) before any predecessor is derived from it. A sequence is valid only if its indices are **exactly 0..N−1, consecutive, unique, and in array order** — array position `i` holds the paragraph with `index === i`. (At chapter scale this validation is negligible in cost, and correctness beats micro-optimization here.)

**Fail-closed on an invalid sequence.** If the sequence fails validation — missing, duplicated, non-consecutive, or out-of-order indices — **continuity attribution is disabled for that invocation**: no occurrence receives a continuity dyad from that sequence. Textual attribution (from the occurrence's own text) and ledger attribution (from the rules/locks) do **not** depend on the sequence and proceed normally. One diagnostic, `continuity_sequence_invalid`, is recorded per invocation (not per occurrence, to avoid diagnostic spam). A malformed sequence is untrustworthy as a whole; partial trust would require proving which entries are unaffected, so the conservative choice is to derive no predecessor from it at all.

**No cross-chapter predecessor, ever.** A concatenated multi-chapter array fails validation (its indices restart at 0, so they are duplicated) and can therefore never yield a predecessor across a chapter boundary. The first paragraph of a chapter (index 0) has no predecessor in its chapter's sequence (Correction 3 §2), and a paragraph from another chapter is never a valid preceding paragraph.

**Chapter identity, present and future.** Today `ParagraphPair` carries no chapter identifier, so the structural validation above **is** the enforcement mechanism; no new field is mandated (adding one would be scope expansion beyond the planned files, and the validation achieves the same guarantee without it). If a future change adds a chapter identifier to `ParagraphPair`, the validation must additionally compare it — the predecessor's chapter identity must equal the current paragraph's.

**The merge inherits the invariant.** The merge's `paragraphByIndex` map is only valid on a validated sequence. On validation failure the merge must not use index-based predecessor lookup at all; it inherits the attribution step's fail-closed behavior (continuity attribution unavailable for that invocation, `continuity_sequence_invalid` recorded).

## 4. New test assertions (added to T-4.3-03; no new test ID)

- **I1 — duplicated index.** The sequence contains two paragraphs with `index: 3` (otherwise well-formed). Assertions: validation fails → continuity attribution **disabled for the invocation** (no continuity dyad for any occurrence); textual/ledger attribution unaffected; one `continuity_sequence_invalid` diagnostic recorded; no continuity finding, no continuity-derived lock, no repair.
- **I2 — missing / non-consecutive index.** The sequence jumps from index 2 to index 4 (index 3 missing). Assertions: validation fails → same fail-closed behavior as I1 (unattributed for continuity purposes + `continuity_sequence_invalid`); the paragraph at index 4 does **not** take the index-2 paragraph as its predecessor by array position.
- **I3 — out-of-order indices.** The array order does not match index order (e.g. the paragraph with `index: 2` appears before the one with `index: 1`). Assertions: validation fails → same fail-closed behavior as I1.
- **I4 — multi-chapter concatenation (the chapter-identity case).** An array formed by concatenating two chapters' paragraphs (indices restart at 0 in the second chapter). Assertions: validation fails (duplicated indices) → the second chapter's index-0 paragraph does **not** take the first chapter's last paragraph as its predecessor; continuity attribution disabled for the invocation + `continuity_sequence_invalid`; no finding, no lock, no repair from a cross-chapter predecessor.
- **I5 — valid-sequence control.** A well-formed single-chapter sequence (indices 0..N−1, consecutive, unique, in order) with the preceding paragraph attributed to the claimed dyad and no boundary. Assertions: continuity attribution **is** permitted (validation-only finding; no lock, no repair). This pins that the validation does not block the normal path.

## 5. What this correction changes (exact list)

| Source | Change |
|---|---|
| Implementation Note Correction 3 §2 (sequence derivation) | **Amended:** "the ordered sequence" is now defined as a **validated single-chapter** sequence — indices exactly 0..N−1, consecutive, unique, in array order (§3). |
| Addendum 3 §4.1 / Correction 3 §2 | **Clarified, not changed:** "immediately preceding paragraph" means the predecessor in the same chapter's validated sequence; a cross-chapter predecessor is never valid (§3). |
| Authorization DRAFT §2 (governing documents) | **Read as amended:** when the authorization is finalized, this correction is added to the governing-documents list, and the §3 summary of clarification B is read with the invariant in §3 above. |
| T-4.3-03 | **Amended:** assertions §5.34–§5.36 added (cases I1–I5) (§4). |
| Everything else | **Unchanged.** The acceptance bar stays **234/234**; no new test IDs; no new milestone; no broad redesign; all existing scope restrictions stand. |

---

*Correction 4 prepared 2026-11-14 by Muse (project lead), in response to ChatGPT's ninth review. It corrects Implementation Note Correction 3 §2. The plan, Addendum 1, Addendum 2, Addendum 3, the Addendum 3 Correction, the Implementation Note, the Implementation Note Correction, Correction 2, Correction 3, and the Authorization DRAFT are preserved unchanged. No implementation is authorized by this correction; implementation still requires the owner's explicit authorization, on the authorization package as amended by this correction. ChatGPT's stated position: with this invariant documented, it considers the PPH-4.3 design ready for the owner's authorization decision, with no further general planning round.*
