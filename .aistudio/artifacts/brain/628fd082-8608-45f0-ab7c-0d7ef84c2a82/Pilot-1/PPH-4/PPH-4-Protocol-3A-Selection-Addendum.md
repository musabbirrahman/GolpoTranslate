# GolpoTranslate — PPH-4 Protocol-Selection Addendum: Option B (Protocol 3A — Deferred Blind Set C Execution)

**Document ID:** `PPH-4-Protocol-3A-Selection-Addendum`  
**Parent Documents:**  
- `Pilot-1/PPH-4/PPH-4-Generalization-Gate.md`  
- `Pilot-1/PPH-4/PPH-4-Final-Readiness-Verification.md`  
- `Pilot-1/PPH-4/PPH-3-Baseline-Execution-Report.md`  
**Authorized Selection:** **Option B — Deferred Blind Set C Execution (`Protocol 3A`)**  
**Status:** Documentation-Only Governance Lock (Zero Code or Prompt Modifications)

---

## 1. Formal Protocol Selection & Pre-Implementation Baseline Disclosure

1. **Selected Evaluation Protocol:** **Option B — Deferred Blind Set C Execution (`Protocol 3A`)** is formally locked as the governing evaluation protocol for the Sealed Literary Evaluation Corpus (`Set C`).
2. **Explicit Pre-Implementation Disclosure:**
   - The original Step 5 pre-implementation `Set C` baseline translation was **not executed prior to PPH-4 implementation** because the five external `Set C` manuscripts were held sealed outside the development environment and were unavailable at baseline time.
   - Instead of self-generating or improvising a substitute corpus inside the development environment, `Set C` remains sealed under external human custody until `PPH-4.1` through `PPH-4.5` have been fully implemented, tested against the `275`-test deterministic suite (`212` Legacy + `27` Set A + `36` Set B-SPEC), and frozen.

---

## 2. Definition of Protocol 3A: Paired Retrospective Comparison

Under **Protocol 3A**, once all PPH-4 milestones (`PPH-4.1`–`PPH-4.5`) are completed and frozen, the **exact same five externally held `Set C` manuscripts** (`Story C-01` through `Story C-05`) will be translated in a **Paired Retrospective Comparison** across two locked system builds:

1. **System Arm 1 — Archived, Unmodified PPH-3 Snapshot (`pph3-frozen-snapshot`):**
   - Executes the exact PPH-3 source code (`lib/types.ts`, `lib/chunker.ts`, `lib/terminology.ts`, `lib/gemini-service.ts`, `app/api/translate/route.ts`) verified against the SHA-256 checksums recorded in `Pilot-1/PPH-4/baselines/pph3-source-manifest.json`.
2. **System Arm 2 — Frozen, Completed PPH-4 Implementation (`pph4-frozen-build`):**
   - Executes the frozen post-`PPH-4.5` implementation verified against its post-implementation SHA-256 manifest.

### Epistemic Distinction in All Subsequent Reports
All subsequent evaluation and benchmark reports **must explicitly label Set C results as a "Paired Retrospective Comparison (Protocol 3A)"** rather than a chronologically pre-implementation baseline. Specifically:
- **Deterministic Suites (`212` Legacy, `27` Set A, `36` Set B-SPEC):** Possess a **true chronological pre-implementation baseline** executed and archived on `2026-11-12T07:50:56Z` (`Pilot-1/PPH-4/baselines/set-a-b-pre-pph4-baseline.json`).
- **Sealed Literary Corpus (`Set C`):** Possesses a **chronologically deferred, paired retrospective comparison (`Protocol 3A`)** executed after PPH-4 code freeze on the bit-for-bit preserved PPH-3 snapshot vs. the frozen PPH-4 build. Because `Set C` remained physically outside the development environment throughout PPH-4 implementation, this paired retrospective design preserves 100% blind anti-leakage integrity while controlling for API time-of-day and runtime conditions.

---

## 3. Comparable Configuration & Snapshot Reproducibility Requirements

To guarantee that the paired retrospective comparison measures only the engineering differences between PPH-3 and PPH-4 (with zero confounding variables):

1. **Identical Runtime & Model Configuration:**
   - Both the PPH-3 snapshot run and the PPH-4 frozen run on `Set C` must use the exact same model constants (`DEFAULT_MODEL = 'gemini-3-flash-preview'`, `FALLBACK_MODELS`, `STAGE5_MODELS`), chunking parameters (`maxWordsPerChunk = 600`, `contextWindow = 2`), and Stage 3/4/5 window sizes recorded in `Pilot-1/PPH-4/baselines/pph3-model-config.json`.
   - Each story (`C-01`..`C-05`) under both arms must run in a fresh, isolated session (`clearModelExecutionHistory()`, empty initial project memory/glossary) with full model-execution history logged.
2. **Reproducible PPH-3 Snapshot Preservation:**
   - The complete PPH-3 execution state is preserved across two redundant layers:
     - **Cryptographic & Environment Manifest (`Pilot-1/PPH-4/baselines/pph3-source-manifest.json`):** Records Node (`v22.23.2`), TSX (`v4.23.15`), npm (`10.9.8`), all dependencies from `package.json` (`@google/genai: ^2.32.0`, `next: ^15.4.9`, `typescript: 5.9.3`), and the exact SHA-256 hashes of all 10 source and configuration files (`lib/types.ts`, `lib/chunker.ts`, `lib/chunker.test.ts`, `lib/terminology.ts`, `lib/gemini-service.ts`, `lib/terminology.test.ts`, `app/api/translate/route.ts`, `package.json`, `tsconfig.json`, `next.config.ts`).
     - **Executable Snapshot Archive (`/tmp/pph3-frozen-snapshot/` with `SHA256SUMS.txt`):** Contains exact verbatim copies of all 10 files verified via `sha256sum -c SHA256SUMS.txt` (`10/10 OK`). Before executing Protocol 3A on `Set C`, the runner must verify `sha256sum -c SHA256SUMS.txt` against `pph3-source-manifest.json` and abort if any hash differs.

---

## 4. External Custody, Non-Contamination, & Blinded Comparative Review

1. **External Evaluator Custody of `Set C`:**
   - The independent human evaluator retains exclusive custody of `Set C` and its source manuscripts throughout PPH-4 implementation (`PPH-4.1`–`PPH-4.5`).
   - Argon **must not** inspect, generate, receive, or use `Set C` manuscripts as examples or test cases at any point prior to PPH-4 implementation freeze.
2. **Output Anonymization & Blinded Comparative Review:**
   - When Protocol 3A is executed after PPH-4 freeze, the resulting Stage 4 final Bangla translations from **PPH-3** and **PPH-4** for each story $s \in \{\text{C-01}, \dots, \text{C-05}\}$ must be packaged for independent human evaluation under **blinded, randomized labels (`Translation Variant A` vs. `Translation Variant B`)**:
     - The assignment of `(PPH-3, PPH-4)` to `(Variant A, Variant B)` is randomized independently per story and recorded only in a sealed key file (`Pilot-1/PPH-4/set-c-blinding-key.json`) withheld from the reviewer packets.
     - Reviewer packets must strip all system metadata, Stage 1–5 intermediate logs, lint counts, and version identifiers so the native Bangla literary reviewer evaluates both translations blind to which build produced which output.
     - Unblinding occurs only after the completed human review scores and defect classifications for all five `Set C` stories are returned and locked.

---

## 5. Compliance & Stop Condition

- **Set C Status:** Not uploaded, generated, or inspected.
- **Codebase Status:** Zero modifications to application source code, prompts, configuration, glossary, manuscripts, translations, or benchmark expectations.
- **PPH-4 Implementation Status:** Not started; Protocol 3A not executed.
- **Stop Condition:** Stopping here and awaiting separate authorization to begin **`PPH-4.1`**.

---

## 6. Hardening & Correction Addendum (Dated: 2026-11-13) — Corrected Runner Parameters, Durable Snapshot Path, Fairness Rules (Step 4), and Blind Packet Rules (Step 5)

> **Governance Note:** Per the *PPH-3 Baseline Hardening — Protocol 3A* authorization (`2026-11-13`), Sections 1–5 above are preserved unaltered. This addendum corrects the runner parameter citation in Section 3.1, updates the durable snapshot path in Section 3.2, and locks the mandatory Step 4 fairness rules and Step 5 blind review packet diagnostic-stripping rules.

### 6.1 Correction to Section 3 (`Lines 43 & 48`)

| Section / Line | Original Statement in Addendum | Corrected Finding (`2026-11-13`) | Evidence Used & Label | Changes Protocol Verdict? |
| :--- | :--- | :--- | :--- | :---: |
| **Section 3.1 (Line 43)** | Cited `chunking parameters (maxWordsPerChunk = 600, contextWindow = 2), and Stage 3/4/5 window sizes recorded in Pilot-1/PPH-4/baselines/pph3-model-config.json` (which listed `600` and Stage 4/5 window overrides of `20`). | Both Protocol 3A arms must execute with the actual parameters used by `Pilot-1/diagnostics/run-pilot-1.ts` and the library defaults: **`maxWordsPerChunk = 500`**, **`contextWindow = 2`**, **Stage 3 continuity tail = `3`**, **Stage 4 `windowSize = 15`** (**continuity = `2`**), and **Stage 5 `windowSize = 12`** (single full-manuscript call after Stage 4, no per-chunk Stage 5 call, no auto-heal call). | Direct inspection of `Pilot-1/diagnostics/run-pilot-1.ts` (`L132–133, 372–380, 401–406`) and `lib/gemini-service.ts` (`L1509–1511, 2181–2182, 2859`) — **Directly verified** | **NO** (Option B / Protocol 3A selection stands) |
| **Section 3.2 (Line 48)** | Referenced `/tmp/pph3-frozen-snapshot/` with `SHA256SUMS.txt`. | All 10 verbatim PPH-3 files (`lib/types.ts`, `lib/chunker.ts`, `lib/chunker.test.ts`, `lib/terminology.ts`, `lib/gemini-service.ts`, `lib/terminology.test.ts`, `app/api/translate/route.ts`, `package.json`, `tsconfig.json`, `next.config.ts`) plus `bun.lock` are durably archived in **`Pilot-1/PPH-4/baselines/pph3-frozen-files/`** with `SHA256SUMS.txt` verified `10/10` against `pph3-source-manifest.json`. | `sha256sum -c SHA256SUMS.txt` in `Pilot-1/PPH-4/baselines/pph3-frozen-files/` — **Directly verified** | **NO** |

### 6.2 Protocol 3A Paired Comparison Fairness Rules (Step 4)

1. **Interleaved Per-Story Execution:**
   - System Arm 1 (`PPH-3 Frozen Snapshot` from `Pilot-1/PPH-4/baselines/pph3-frozen-files/`) and System Arm 2 (`PPH-4 Frozen Build`) must execute each `Set C` story in **interleaved order** (`Story C-01 Arm 1` $\rightarrow$ `Story C-01 Arm 2`, then `Story C-02 Arm 1` $\rightarrow$ `Story C-02 Arm 2`, through `Story C-05`) before moving to the next story, ensuring neither arm benefits from a different model state or API time window.
2. **Model-Parity Rule & Non-Comparability Flagging (No Retries Until Parity):**
   - Both arms must be invoked under identical model configuration (`DEFAULT_MODEL = 'gemini-3-flash-preview'`, `FALLBACK_MODELS`, `STAGE5_MODELS`) and identical runtime parameters (`maxWordsPerChunk = 500`, `contextWindow = 2`, Stage 3 continuity tail = `3`, Stage 4 `windowSize = 15` / continuity = `2`, Stage 5 `windowSize = 12`).
   - **Prohibition on Retrying Until Parity:** Deliberately diverging from the earlier audit suggestion, the runner **must NOT retry a story pair until model parity is achieved**, because retrying until parity can introduce selection bias.
   - **Non-Comparable Flagging:** If any story pair is non-comparable (e.g., different models actually served across the pair, different runtime parameters, or a failed execution), the harness must **flag that pair as non-comparable and report it separately** in the evaluation dossier alongside the full `ModelExecutionRecord[]` logs for both arms.

### 6.3 Blind Review Packet Diagnostic-Stripping Rules (Step 5)

To guarantee that the independent human reviewer cannot infer which translation was produced by PPH-3 vs. PPH-4, the Protocol 3A blind review packet generator must enforce the following strict stripping rules:
1. **Permitted Content Only:** Each reviewer-facing packet (`story-c01-blind-review.md` .. `story-c05-blind-review.md`) must contain **ONLY**:
   - Story identifier and title.
   - Paragraph-aligned (`[P01]..[Pnn]`, with `---` scene breaks preserved at exact paragraph indices) **Source English**, **`Translation Variant A` (Bangla)**, and **`Translation Variant B` (Bangla)** (using the final post-Stage-4 Bangla prose for each arm).
2. **Mandatory Stripped Elements (Zero Leakage):** The packet generator must strip **100%** of:
   - Stage 5 verification scores, issue counts, severity labels, and Stage 5 issue tables.
   - Stage 3 vs. Stage 4 comparison blocks and paragraph change tags (`*(Stage 4 Refined)*` / `*(Stage 3 Preserved Unchanged)*`).
   - Stage 4 `editorialNotes` and `editorialChanges` logs.
   - Stage 1 and Stage 3 extracted character tables, glossary/terminology tables, and `stage1Coverage` metrics.
   - Model identifiers (`gemini-3-flash-preview`, `gemini-3.1-flash-lite`, etc.), `fallbackTriggered` flags, execution timestamps, and stage latencies (`durationMs`).
   - Chunk counts, chunk word counts, and chunk boundary markers.
3. **Sequestered Diagnostics Storage:** All raw diagnostics, Stage 1–5 intermediate states, and `ModelExecutionRecord[]` histories for both arms must be written to a sealed directory (`Pilot-1/PPH-4/set-c-sealed-diagnostics/`) alongside `Pilot-1/PPH-4/set-c-blinding-key.json` and withheld from the human reviewer until all evaluation scores and defect annotations are locked.

