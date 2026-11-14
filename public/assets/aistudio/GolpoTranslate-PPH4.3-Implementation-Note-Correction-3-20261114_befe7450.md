# PPH-4.3 Implementation Note — Correction 3 (preceding context from the ordered sequence)

**Date:** 2026-11-14
**Corrects:** `GolpoTranslate-PPH4.3-Implementation-Note-Correction-2-20261114.md` (Implementation Note Correction 2), §2 — specifically its requirement that the attribution step "receive the preceding paragraph as an input", which left open *whose* preceding paragraph it is; and clarifies `GolpoTranslate-PPH4.3-Plan-Addendum-3-20261114.md` (Addendum 3), §4.1 — specifically "immediately preceding paragraph" and "no scene break".
**Status:** PLANNING ONLY — NOT AUTHORIZED. This is a short correction, not another addendum, milestone, or redesign. It does not authorize implementation, and it modifies no application code, tests, prompts, configuration, manuscripts, or frozen artifacts. The plan, Addendum 1, Addendum 2, Addendum 3, the Addendum 3 Correction, the Implementation Note, the Implementation Note Correction, Correction 2, and the Authorization DRAFT are preserved unchanged; the safeguard in this note governs where it conflicts.
**Prepared by:** Muse (project lead), in response to ChatGPT's eighth review of the PPH-4.3 authorization package (Correction 2 accepted; one final implementation safeguard required before recommending owner authorization).

## 1. The gap being closed

Correction 2 requires the trusted continuity resolver to run on "the paragraph + preceding context" and requires the attribution step to receive the preceding context as an input. It does not say where that preceding context comes from. A caller could supply an arbitrary preceding paragraph — invented text, or a paragraph lifted from elsewhere in the chapter — and the resolver would then attribute the current paragraph's dialogue to a dyad on the strength of context that was never actually adjacent to it in the manuscript. Provenance of the *context* must be as trustworthy as provenance of the *source*.

**General rule:** the preceding context supplied to the continuity resolver must come from the **actual ordered manuscript/window sequence**, not arbitrary caller-provided text. The resolver derives it by index from the ordered paragraph sequence the stage is processing. A caller-supplied preceding paragraph is **not an input to the resolver at all** — if one is supplied, it is ignored.

## 2. The safeguard (exact)

**Derivation by index (both stages).** The attribution step receives the ordered sequence and the current paragraph's index, and derives the preceding paragraph itself as `sequence[index − 1]`:

- **Stage 4** (`runLiteraryEditingPass`, gemini-service.ts:2703): the sequence is the chapter's ordered `ParagraphPair[]`, and the current paragraph's global index is `win.startParagraphIndex + idx` (the sanitizer call site, :3016, already has both in scope). The preceding paragraph is `paragraphs[globalIdx − 1]` — the real preceding paragraph in the assembled chapter, whether it sits in the same window or the previous window. The register-aware sanitizer/lint path receives (ordered paragraphs, global paragraph index); it does **not** receive a caller-chosen preceding paragraph.
- **Stage 5** (`mergeVerificationReportWithTerminologyLint`, terminology.ts:4926): the sequence is the `paragraphs` array passed to the merge, keyed by `p.index` (`paragraphByIndex`). The preceding paragraph is the pair at `paragraphIndex − 1` in that same array.

**Window boundaries are not continuity boundaries.** Stage 4 windows are arbitrary 15-paragraph slices (`splitParagraphsIntoStage4Windows`, gemini-service.ts:2384); a window boundary carries no manuscript meaning. Continuity attribution **may** cross a window boundary — the first paragraph of Window 2 may take its continuity dyad from the last paragraph of Window 1 — because that is the real ordered sequence, and cross-window attribution is the point of the D-05 fix.

**Scene breaks and chapter boundaries are hard stops.** The resolver reads the preceding paragraph's own boundary flags from the sequence — `sceneBreakAfter` / `sceneBreakMarker` on `ParagraphPair` (types.ts:162), set by `parseParagraphsWithSceneBreaks` (chunker.ts) for ornamental markers (`***`, `* * *`, `---`, via `isOrnamentalSceneBreak`) and for multiple consecutive blank lines. If `paragraphs[index − 1].sceneBreakAfter` is true, continuity attribution **cannot cross it**: the current paragraph has no continuity dyad from that predecessor. A chapter boundary is likewise a hard stop: the first paragraph of a chapter (index 0 in its chapter's sequence) has **no** preceding paragraph, and a paragraph from another chapter is never a valid preceding paragraph.

**Occurrence-level preservation.** The resolver's dyad is applied **per occurrence**, not per paragraph. The per-occurrence conditions of Addendum 3 §4.1 (no competing tag/vocative/third-character mention in *that* occurrence) are evaluated for each occurrence separately. A paragraph-level dyad never licenses an occurrence that carries its own competing attribution evidence.

**Fail-closed rule.** If the context cannot be established — no preceding paragraph (first paragraph of a chapter), the index is outside the sequence, the preceding paragraph cannot be located by index, or a boundary intervenes — the occurrence is **unattributed** (no finding, no lock, no repair) and a diagnostic `continuity_context_unavailable` is recorded. A continuity *claim* whose sequence-derived resolver result does not return the claimed dyad is rejected under Correction 2 (unattributed + `invalid_fallback_source` diagnostic).

## 3. New test assertions (added to T-4.3-03 and T-4.3-02; no new test ID)

- **H1 — fabricated preceding context (T-4.3-03).** The caller supplies a preceding paragraph claiming the dyad, while the real preceding paragraph in the ordered sequence is attributed to a *different* dyad (or carries `sceneBreakAfter: true`). Assertions: the resolver uses the sequence-derived paragraph, not the caller text → the continuity claim **fails closed** (unattributed + `invalid_fallback_source` diagnostic); zero findings, no lock, no repair.
- **H2 — scene break (T-4.3-03).** The real preceding paragraph has `sceneBreakAfter: true` (ornamental marker `***`) and was attributed to the claimed dyad. Assertions: continuity attribution is **blocked** → unattributed + `continuity_context_unavailable` diagnostic; zero findings, no lock, no repair.
- **H3 — chapter boundary / first paragraph (T-4.3-03).** The current paragraph is index 0 of the chapter (no preceding paragraph) and a continuity claim is supplied. Assertions: **fails closed** (unattributed + `continuity_context_unavailable`); zero findings, no lock, no repair.
- **H4 — cross-window control (T-4.3-02, integration).** The current paragraph is the first paragraph of Stage 4 Window 2; its real preceding paragraph is the last paragraph of Window 1, attributed to the claimed dyad, with no `sceneBreakAfter`. Assertions: continuity attribution **is** permitted (validation-only finding on the violation; no lock, no repair). This pins that window boundaries are not continuity boundaries.
- **H5 — occurrence-level preservation (T-4.3-03).** The current paragraph has two occurrences: occurrence 1 carries a competing tag/vocative (continuity does not apply to it), occurrence 2 has none (continuity applies). Assertions: occurrence 1 gets **no** continuity attribution (no finding from continuity); occurrence 2 gets the continuity attribution (validation-only finding). The dyad is applied per occurrence, never per paragraph.

## 4. What this correction changes (exact list)

| Source | Change |
|---|---|
| Implementation Note Correction 2 §2 (continuity provenance) | **Amended:** the resolver's preceding-context input is now specified — derived by index from the ordered sequence; a caller-supplied preceding paragraph is not a resolver input and is ignored (§2). |
| Addendum 3 §4.1 (continuity conditions) | **Clarified, not changed:** "immediately preceding paragraph" is the sequence-derived paragraph at index − 1; "no scene break" is the concrete `sceneBreakAfter` flag on that paragraph in the ordered sequence (§2). |
| Authorization DRAFT §2 (governing documents) | **Read as amended:** when the authorization is finalized, this correction is added to the governing-documents list, and the §3 summary of clarification B is read with the safeguard in §2 above. |
| T-4.3-03 / T-4.3-02 | **Amended:** assertions §5.31–§5.33 added (cases H1–H3, H5 in T-4.3-03; case H4 in T-4.3-02) (§3). |
| Everything else | **Unchanged.** The acceptance bar stays **234/234**; no new test IDs; no new milestone; no broad redesign; all existing scope restrictions stand. |

---

*Correction 3 prepared 2026-11-14 by Muse (project lead), in response to ChatGPT's eighth review. It corrects Implementation Note Correction 2 §2 and clarifies Addendum 3 §4.1. The plan, Addendum 1, Addendum 2, Addendum 3, the Addendum 3 Correction, the Implementation Note, the Implementation Note Correction, Correction 2, and the Authorization DRAFT are preserved unchanged. No implementation is authorized by this correction; implementation still requires the owner's explicit authorization, on the authorization package as amended by this correction. ChatGPT's stated position: with this safeguard, it considers the PPH-4.3 design ready for the owner's authorization decision, with no further general planning round.*
