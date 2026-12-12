# GolpoTranslate — PPH-3 Baseline Hardening Verification Report (Protocol 3A)

**Document ID:** `PPH-3-Baseline-Hardening-Report`  
**Authorization Reference:** *Authorization: PPH-3 Baseline Hardening — Protocol 3A* (Authorized by Musabbir Rahman, 13 November 2026)  
**Executed At:** `2026-11-13T02:42:45Z`  
**Scope:** Strictly baseline hardening, durable snapshot preservation, lockfile restore verification, configuration correction with historical preservation, Protocol 3A fairness/blinding specification, dated correction addenda, and mechanism-level no-implementation verification.  
**Final Verdict:** **`READY WITH DOCUMENTED LIMITATIONS`**

---

## 1. Evidence-Labeling Legend (Applied Consistently Throughout This Report)

Every finding in this report carries one of three explicit epistemic labels:
1. **`[Directly verified]`** — Established by direct inspection, byte/line counting, or cryptographic hashing (`sha256sum`) of current files in `/app/applet/` and `/.aistudio/artifacts/brain/628fd082-8608-45f0-ab7c-0d7ef84c2a82/`.
2. **`[Independently reproduced]`** — Established by executing a clean command, dependency installation, or automated test run and verifying the live output.
3. **`[Reported, not independently reproduced]`** — Stated in an existing historical document or summary artifact without raw per-call execution logs or without being re-executed during this hardening turn.

---

## 2. Step 1 — Verbatim Frozen PPH-3 Files Verification Table (`10 / 10` Match)

All 10 files listed in `Pilot-1/PPH-4/baselines/pph3-source-manifest.json` (recorded `2026-11-12T10:54:01Z`) were copied byte-for-byte from the **live `/app/applet/` workspace** (not from the GitHub export or public repository) into the durable artifact directory at `Pilot-1/PPH-4/baselines/pph3-frozen-files/` (along with `/app/applet/bun.lock` and a `SHA256SUMS.txt` checksum file).

Each copied file in `Pilot-1/PPH-4/baselines/pph3-frozen-files/` was verified via `sha256sum`, `wc -c`, and `wc -l` against both live `/app/applet/` and the manifest:

| # | File Path | Frozen Copy SHA-256 (`pph3-frozen-files/`) | Bytes | Lines | Matches Manifest & Live `/app/applet/`? | Evidence Label |
| :-: | :--- | :--- | ---: | ---: | :---: | :--- |
| 1 | `lib/types.ts` | `6341e8daadaab90aeb4e669dc9960846807554be0578a8952266144ab015bb23` | `8,104` | `318` | **YES (`10/10`)** | **`[Directly verified]`** |
| 2 | `lib/chunker.ts` | `741e899c19474fdaf8bdbd863f88df9c90c0093e432ae10103688d187ef65703` | `49,987` | `1,453` | **YES (`10/10`)** | **`[Directly verified]`** |
| 3 | `lib/chunker.test.ts` | `8fc07bc4cecbd423c882282ce0d3d1276907daea3fe32ebc45e21b48c144c31f` | `75,281` | `1,716` | **YES (`10/10`)** | **`[Directly verified]`** |
| 4 | `lib/terminology.ts` | `22ef13acac7e8427a831da7480dc9467362a2bacba01e69e8524aa199f594fe4` | `406,007` | `11,681` | **YES (`10/10`)** | **`[Directly verified]`** |
| 5 | `lib/gemini-service.ts` | `81d0575a2e98bd1f22a5d8f5b8c5c50acb73b82cc499096a4ab41bd59f917ba6` | `219,178` | `4,518` | **YES (`10/10`)** | **`[Directly verified]`** |
| 6 | `lib/terminology.test.ts` | `b431a6253eceaa35571be870cb0bc90bdcea89a1cc32d4ef3b40f5a1f4dface8` | `803,576` | `19,450` | **YES (`10/10`)** | **`[Directly verified]`** |
| 7 | `app/api/translate/route.ts` | `317c547e3dc559b3b0ca3855f4a3c0b1dca9e138089e42b2726adfe35bb6fbe8` | `5,225` | `144` | **YES (`10/10`)** | **`[Directly verified]`** |
| 8 | `package.json` | `be1a944c0337bc5d06f9c815f7a13911565d502bfe1c64211f4db6dd1b5a88df` | `999` | `40` | **YES (`10/10`)** | **`[Directly verified]`** |
| 9 | `tsconfig.json` | `68015f80f40f7f7523e2575b8ddac5f410455a3a9148da9a037df33ed7193c8d` | `658` | `29` | **YES (`10/10`)** | **`[Directly verified]`** |
| 10 | `next.config.ts` | `f850c0166355ee9c296bdf04a6c0f2a598b70550e0d62ff3c8f758a17a325e85` | `870` | `36` | **YES (`10/10`)** | **`[Directly verified]`** |
| **Total** | **`Pilot-1/PPH-4/baselines/pph3-frozen-files/`** | **10 Files Verified (`sha256sum -c SHA256SUMS.txt`: `10/10 OK`)** | **`1,569,885`** | **`39,385`** | **`0` Mismatches** | **`[Directly verified]`** |

---

## 3. Step 2 — Completed Manifest Additions & Lockfile Restore Verification

The following items were verified from the live `/app/applet/` environment and added to `Pilot-1/PPH-4/baselines/pph3-source-manifest.json` under `resolvedCriticalPackages` and `hardeningAdditions_2026_11_13`:

### 3.1 Live `bun.lock`, Runner `run-pilot-1.ts`, and Resolved `@google/genai` Version

| Artifact / Field | Verified Value | Details & Cross-Check | Evidence Label |
| :--- | :--- | :--- | :--- |
| **Live `/app/applet/bun.lock`** | `90ad43a18985a8fbf6d08fcd6017d021b3134aa8ad6c13d11070880cf9cd0428` | **`242,303` bytes, `2,122` lines.** Matches the independent GitHub export and public repository (`github.com/musabbirrahman/GolpoTranslate`) `100%`. Also archived at `Pilot-1/PPH-4/baselines/pph3-frozen-files/bun.lock`. | **`[Directly verified]`** |
| **Pilot 1 Runner (`Pilot-1/diagnostics/run-pilot-1.ts`)** | `4a351bdad69a8120b864e9885f89e448ee8b758944391a0695749cfb8ae2c22e` | **`25,678` bytes, `717` lines** (`716` newline characters). Matches expected hash `100%`. | **`[Directly verified]`** |
| **`@google/genai` Declared Range (`package.json:13`)** | `"^2.32.0"` | Declared under `dependencies` in `package.json` (`L13`) and `bun.lock` (`L8`). | **`[Directly verified]`** |
| **`@google/genai` Resolved Installed Version** | `"2.32.0"` | Pinned in `bun.lock` (`L122`: `"@google/genai": ["@google/genai@2.32.0", ...]`) and verified in `/app/applet/node_modules/@google/genai/package.json` (`"version": "2.32.0"`). | **`[Directly verified]`** |

### 3.2 Clean Lockfile Restore & 212-Test Verification (`Step 2.4`)

To verify that the archived lockfile (`Pilot-1/PPH-4/baselines/pph3-frozen-files/bun.lock`) and `package.json` can actually restore the dependency tree and execute the PPH-3 test suite from scratch:
1. **Clean Restore Procedure (`[Independently reproduced]`):**
   - Created an isolated empty directory `/tmp/pph3-lockfile-restore-verify` (with no pre-existing `node_modules`).
   - Copied `package.json`, `bun.lock`, `tsconfig.json`, `next.config.ts`, `lib/*`, and `app/*` from `Pilot-1/PPH-4/baselines/pph3-frozen-files/` (plus UI support modules `components/*`, `lib/storage.ts`, `lib/sample-passages.ts`, and `lib/utils.ts` imported by UI rendering tests at `lib/terminology.test.ts:151–166`).
   - Executed **`bun install --frozen-lockfile`** (`bun install v1.4.4 (38afee6c8)`):
     - **Result:** **`887 packages installed [3.42s]`** with zero lockfile mismatches or errors.
     - **Restored `@google/genai` version:** **`2.32.0`** (`node -e 'console.log(require("./node_modules/@google/genai/package.json").version)'`).
2. **Test Suite Execution in Restored Environment (`[Independently reproduced]`):**
   - Executed `npx tsx --test lib/chunker.test.ts lib/terminology.test.ts` inside `/tmp/pph3-lockfile-restore-verify`:
     - **Result:** **`212 / 212` tests passing (`# tests 212, # pass 212, # fail 0, duration_ms 3304.896896`)** on `Node v22.23.2`, `tsx v4.23.15`.
     - *(Cross-check reference: Muse independently reproduced `212 / 212` passing from the public repository on `Node v24.22.1`, `tsx v4.23.15` in `3,243 ms` — **`[Independently reproduced]`**).*
   - Cleaned up `/tmp/pph3-lockfile-restore-verify` after verification.
3. **Architectural Note on UI Imports in `lib/terminology.test.ts` (`[Directly verified]`):**
   - While the 5-stage translation pipeline (`lib/types.ts`, `lib/chunker.ts`, `lib/terminology.ts`, `lib/gemini-service.ts`, `app/api/translate/route.ts`) and `Pilot-1/diagnostics/run-pilot-1.ts` are 100% self-contained and do **not** import from `components/`, `lib/storage.ts`, `lib/sample-passages.ts`, or `lib/utils.ts`, lines `151–166` of `lib/terminology.test.ts` import `../components/VerificationAndEditorialPanel`, `../components/ContextAndMemoryPanel`, and `../components/WorkspaceView` to run static markup (`renderToStaticMarkup`) tests.

---

## 4. Step 3 — Corrected Model & Pipeline Configuration (`pph3-model-config.json`)

`Pilot-1/PPH-4/baselines/pph3-model-config.json` has been updated to record the actual parameters used by `Pilot-1/diagnostics/run-pilot-1.ts` and the library defaults, while preserving the original `2026-11-12T07:52:44Z` block verbatim under `historicalOriginalRecord_2026_11_12`:

| Parameter | Original Config Value (`2026-11-12T07:52:44Z`) | Corrected Verified Value (`2026-11-13`) | Source Code Evidence | Evidence Label |
| :--- | :---: | :---: | :--- | :--- |
| **`maxWordsPerChunk` (Library Default & Runner)** | `500` (default) / `600` (runner) | **`500`** (both library default and runner) | `lib/types.ts:289` (`DEFAULT_APP_SETTINGS.maxWordsPerChunk = 500`); `run-pilot-1.ts:132` (`const maxWordsPerChunk = DEFAULT_APP_SETTINGS.maxWordsPerChunk; // 500`) | **`[Directly verified]`** |
| **`contextWindow` (Runner)** | `2` | **`2`** | `run-pilot-1.ts:133` (`const contextWindow = 2;`) | **`[Directly verified]`** |
| **Stage 3 Default Context Window & Continuity Tail** | `4` / tail `3` | **`4`** / continuity tail **`3`** | `lib/gemini-service.ts:1509–1511, 1566` (`STAGE3_DEFAULT_CONTEXT_WINDOW = 4`; `buildCrossChunkContinuityBlock` slices `priorTranslatedPairs.slice(-3)`) | **`[Directly verified]`** |
| **Stage 4 Window Size (`STAGE4_DEFAULT_WINDOW_SIZE`)** | `15` (default) / `20` (runner override) | **`15`** (runner passes **no** override) | `lib/gemini-service.ts:2181` (`STAGE4_DEFAULT_WINDOW_SIZE = 15`); `run-pilot-1.ts:372–380` (`runLiteraryEditingPass` called with no `windowSize` argument) | **`[Directly verified]`** |
| **Stage 4 Continuity Count (`STAGE4_CONTINUITY_PARAGRAPH_COUNT`)** | `2` | **`2`** | `lib/gemini-service.ts:2182` (`STAGE4_CONTINUITY_PARAGRAPH_COUNT = 2`) | **`[Directly verified]`** |
| **Stage 5 Window Size (`STAGE5_DEFAULT_WINDOW_SIZE`)** | `12` (default) / `20` (runner override) | **`12`** (runner passes **no** override) | `lib/gemini-service.ts:2859` (`STAGE5_DEFAULT_WINDOW_SIZE = 12`); `run-pilot-1.ts:401–406` (`verifyTranslationAccuracy` called with no `windowSize` argument) | **`[Directly verified]`** |
| **Stage 5 Execution Frequency & Auto-Heal in Runner** | *(Erroneously claimed per-chunk + auto-heal in audit)* | **Single full-manuscript `verifyTranslationAccuracy` call after Stage 4; `0` per-chunk Stage 5 calls; `0` auto-heal calls** | `run-pilot-1.ts:398–418` | **`[Directly verified]`** |

---

## 5. Step 4 — Protocol 3A Fairness Rules

Added to `Pilot-1/PPH-4/PPH-4-Protocol-3A-Selection-Addendum.md` (§6.2):
1. **Interleaved Per-Story Execution:**
   - Arm 1 (`PPH-3 Frozen Snapshot` in `Pilot-1/PPH-4/baselines/pph3-frozen-files/`) and Arm 2 (`PPH-4 Frozen Build`) must translate each `Set C` story back-to-back (`Story C-01 Arm 1` $\rightarrow$ `Story C-01 Arm 2`, then `Story C-02 Arm 1` $\rightarrow$ `Story C-02 Arm 2`, through `Story C-05`) before advancing to the next story, preventing either arm from benefiting from a different model state or API time window.
2. **Model-Parity Rule & Non-Comparability Flagging (No Retries Until Parity):**
   - Both arms must run under identical model configuration (`DEFAULT_MODEL = 'gemini-3-flash-preview'`, `FALLBACK_MODELS`, `STAGE5_MODELS`) and identical runtime parameters (`maxWordsPerChunk = 500`, `contextWindow = 2`, Stage 3 continuity tail = `3`, Stage 4 `windowSize = 15` / continuity = `2`, Stage 5 `windowSize = 12`).
   - **No Retrying Until Parity:** Deliberately diverging from the earlier audit's suggestion, Protocol 3A **must NOT retry a pair until parity is achieved**. If a pair is non-comparable (different models actually served, different parameters, or failed execution), it must be **flagged as non-comparable and reported separately**, avoiding retry-induced selection bias.

---

## 6. Step 5 — Blind Review Packet Diagnostic-Stripping Rules

Added to `Pilot-1/PPH-4/PPH-4-Protocol-3A-Selection-Addendum.md` (§6.3):
- **Permitted Reviewer-Facing Content Only:** Blind review packets (`story-c01-blind-review.md` .. `story-c05-blind-review.md`) must contain **ONLY** paragraph-aligned (`[P01]..[Pnn]`, with `---` scene breaks preserved) **Source English + `Translation Variant A` + `Translation Variant B`** (the final post-Stage-4 Bangla prose for each arm).
- **Mandatory Stripping:** All diagnostics, Stage 5 verification scores/issue counts/tables, Stage 3 vs. Stage 4 comparison blocks, paragraph diff labels (`*(Stage 4 Refined)*` / `*(Stage 3 Preserved Unchanged)*`), editorial notes/changes, glossary/character tables, chunk boundary markers, execution durations, and model identifiers must be completely stripped so no metadata can unblind the reviewer.
- **Sequestered Storage:** Raw diagnostics and `ModelExecutionRecord[]` histories for both arms must be stored in a sealed directory (`Pilot-1/PPH-4/set-c-sealed-diagnostics/`) alongside `Pilot-1/PPH-4/set-c-blinding-key.json` until human review scoring is locked.

---

## 7. Summary of the Three Dated Correction Addenda (Historical Originals Preserved)

In compliance with the non-overwrite rule, the original text of all three historical documents was preserved untouched, and dated correction addenda (`2026-11-13`) were appended to each:

| Document | Original Erroneous Statement(s) | Corrected Finding | Evidence Used & Label | Verdict Changed? |
| :--- | :--- | :--- | :--- | :---: |
| **1. `PPH-4-Protocol-3A-Reproducibility-Audit.md`** *(Addendum appended at L262–316)* | (a) §2 verification table had wrong SHA-256 hashes for 7 `.ts` files and wrong byte counts for all 10 files; (b) §1 cited `bun.lock` hash `c0bf12...` and `@google/genai ^1.29.0`; (c) §3 claimed per-chunk Stage 5 + auto-heal in `run-pilot-1.ts`; (d) §5 proposed retrying pairs until model parity. | (a) True `10/10` manifest hashes and byte counts (`1,569,885` bytes total) verified; (b) live `bun.lock` hashes to `90ad43a18985a8fbf6d08fcd6017d021b3134aa8ad6c13d11070880cf9cd0428` (`242,303` bytes) and `package.json` declares `@google/genai: ^2.32.0` (resolved `2.32.0`); (c) `run-pilot-1.ts` calls `verifyTranslationAccuracy` once after Stage 4 with no per-chunk Stage 5 or auto-heal; (d) non-comparable pairs are flagged and reported separately without retrying. | `sha256sum`, `wc -c -l`, and full inspection of `run-pilot-1.ts` — **`[Directly verified]`** | **NO** (Initial `NOT READY` verdict at audit time stood due to wiped `/tmp` snapshot; now resolved by this hardening) |
| **2. `PPH-3-Baseline-Execution-Report.md`** *(Section 9 appended at L151–180)* | §3 (`2026-11-12T07:52:44Z`, origin of the `600`/`20` error) listed `maxWordsPerChunk = 500 (default) / 600 (run-pilot-1.ts)` and Stage 4/5 `run-pilot-1.ts` window overrides of `20`; §8 referenced `/tmp/pph3-frozen-snapshot/`. | `run-pilot-1.ts` uses `maxWordsPerChunk = 500`, `contextWindow = 2`, Stage 4 `windowSize = 15`, and Stage 5 `windowSize = 12` (zero `600` or `20` overrides); durable snapshot is stored at `Pilot-1/PPH-4/baselines/pph3-frozen-files/`. | Direct inspection of `run-pilot-1.ts` (`L132–133, 372–380, 401–406`) and `lib/gemini-service.ts` — **`[Directly verified]`** | **NO** |
| **3. `PPH-4-Protocol-3A-Selection-Addendum.md`** *(Section 6 appended at L72–118)* | §3.1 repeated `maxWordsPerChunk = 600` and referenced `pph3-model-config.json`'s `20`-paragraph window overrides; §3.2 referenced `/tmp/pph3-frozen-snapshot/`. | Corrected to `maxWordsPerChunk = 500`, `contextWindow = 2`, Stage 3 tail `3`, Stage 4 `windowSize = 15` (continuity `2`), Stage 5 `windowSize = 12`, and durable snapshot path `Pilot-1/PPH-4/baselines/pph3-frozen-files/`, plus Step 4 fairness rules and Step 5 blind packet rules. | Direct inspection of `run-pilot-1.ts` and `pph3-frozen-files/` — **`[Directly verified]`** | **NO** |

---

## 8. Model Execution Evidence (Fallback Distribution Status)

In accordance with the hardening requirements, the four aspects of model execution are explicitly separated below:

1. **Configured Primary Model (`[Directly verified]`):**
   - `DEFAULT_MODEL = 'gemini-3-flash-preview'` (`lib/gemini-service.ts:64`).
2. **Configured Fallback Order (`[Directly verified]`):**
   - `FALLBACK_MODELS = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest']` (`lib/gemini-service.ts:65–70`).
   - `STAGE5_MODELS = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest']` (`lib/gemini-service.ts:72–77`).
   - *(Note: `gemini-2.5-flash`, which was mentioned in `pph3-model-config.json` line 19 and `Pilot-1-Final-Evaluation-Report.md` line 55, is **not** present anywhere in `lib/gemini-service.ts` — **`[Directly verified]`**).*
3. **Model Actually Used in Each API Call & 4. Provenance of Evidence (Execution Logs vs. Configuration):**
   - **Surviving Raw `ModelExecutionRecord[]` Log (`[Directly verified]`):**
     - `Pilot-1/diagnostics/pph3-test-b-isolated-result.json` (`L142–154`) contains the raw `modelExecutionHistory` array for the isolated Test B run (`1` API call): `requestedPrimaryModel: "gemini-3-flash-preview"`, `modelUsed: "gemini-3.1-flash-lite"`, `fallbackTriggered: true`, `attemptedModels: ["gemini-3-flash-preview", "gemini-3.1-flash-lite"]`, `durationMs: 9070`.
   - **Per-Story Aggregated Fallback Distribution (`[Reported, not independently reproduced]`):**
     - The individual raw `Pilot-1/diagnostics/story-01-diagnostics.json` .. `story-05-diagnostics.json` files are **not** present in `Pilot-1/diagnostics/`.
     - However, the consolidated diagnostic summary (`Pilot-1/diagnostics/pilot-1-consolidated-metrics.md`, lines `142, 286, 444, 554, 719`) and `Pilot-1/reports/Pilot-1-Final-Evaluation-Report.md` (§4, lines `61–69`) report the aggregated per-story telemetry totals across the 5 primary Pilot 1 runs (`76` calls total):

| Story ID | Total API Calls | `gemini-3-flash-preview` (Primary) | `gemini-3.1-flash-lite` (Fallback) | Fallback Rate | Provenance & Evidence Label |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`story-01`** | `15` | `7` (`46.7%`) | `8` (`53.3%`) | `8 / 15` | Consolidated summary (`pilot-1-consolidated-metrics.md:142`) — **`[Reported, not independently reproduced]`** |
| **`story-02`** | `16` | `1` (`6.3%`) | `15` (`93.8%`) | `15 / 16` | Consolidated summary (`pilot-1-consolidated-metrics.md:286`) — **`[Reported, not independently reproduced]`** |
| **`story-03`** | `15` | `2` (`13.3%`) | `13` (`86.7%`) | `13 / 15` | Consolidated summary (`pilot-1-consolidated-metrics.md:444`) — **`[Reported, not independently reproduced]`** |
| **`story-04`** | `15` | `0` (`0.0%`) | `15` (`100.0%`) | `15 / 15` | Consolidated summary (`pilot-1-consolidated-metrics.md:554`) — **`[Reported, not independently reproduced]`** |
| **`story-05`** | `15` | `0` (`0.0%`) | `15` (`100.0%`) | `15 / 15` | Consolidated summary (`pilot-1-consolidated-metrics.md:719`) — **`[Reported, not independently reproduced]`** |
| **Primary Subtotal (Stories 01–05)** | **`76`** | **`10` (`13.2%`)** | **`66` (`86.8%`)** | **`66 / 76` (`86.8%`)** | Consolidated summary — **`[Reported, not independently reproduced]`** |
| **Isolated Test B (`pph3-test-b-isolated-result.json`)** | **`1`** | **`0` (`0.0%`)** | **`1` (`100.0%`)** | **`1 / 1` (`100.0%`)** | Raw `ModelExecutionRecord` in `pph3-test-b-isolated-result.json:142–154` — **`[Directly verified]`** |

   - **Per-Stage Attribution in `pph3-model-config.json` (`pilot1ObservedRuntimeModels`):**
     - Because the raw `story-01..05-diagnostics.json` files are absent from `Pilot-1/diagnostics/` and `pilot-1-consolidated-metrics.md` only reports story-level totals (`modelsUsed`) rather than stage-level records, the stage-specific breakdown in `pph3-model-config.json` (`stage1_understanding` vs. `stage2..5`) for Stories 01–03 is **reported-in-config only (`[Reported, not independently reproduced]`)**.

---

## 9. Mechanism-Level No-Implementation Verification (`[Directly verified]`)

To verify that PPH-4 (`PPH-4.1` through `PPH-4.5`) has **not** started in any form—whether under proposed function names, alternative function names, or partial/inline logic—both symbol searches and mechanism-level code inspections were performed across `/app/applet/lib/` and `/app/applet/app/`:

1. **Absence of All 13 Proposed PPH-4 Function Names (`[Directly verified]`):**
   - `grep -rnE` across `lib/` and `app/` confirmed **`0` occurrences** of:
     - `extractVerbatimProtectedSpans`
     - `detectSiblingCompoundCollisions`
     - `findUngroundedInlineOrDoublets`
     - `resolveUngroundedInlineOrDoublets`
     - `lintParagraphHomophoneAndTypoCollisions`
     - `lintParagraphContextualVocabulary`
     - `extractDialogueSecondPersonRegisterSignatures`
     - `findUngroundedGlossaryInjections`
     - `deriveBaseMotifFromNumberedTerm`
     - `lintParagraphDirectedPronouns`
     - `extractCumulativeContinuityEntries`
     - `extractRecurringConcreteNounPhrases`
     - `normalizeCharacterDirectedRegisters`
2. **Mechanism Inspection Across `lib/types.ts`, `lib/chunker.ts`, `lib/terminology.ts`, `lib/gemini-service.ts`, and `app/api/translate/route.ts` (`[Directly verified]`):**
   - **No `measurement_unit_distortion` or General Fractional/Decimal Linter (`PPH-4.1`):**
     - `grep -rn "measurement_unit_distortion" lib/ app/` returns `0` matches.
     - Inspection of `lintParagraphNumericalConsistency` in `lib/terminology.ts` (`L11258–11325`) confirms that the **only** fractional logic in the codebase is the pre-existing PPH-2 hardcoded two-entry `halfUnitChecks` array checking `/\bhalf\s+a\s+step\b/i` (`আধ পা` vs. `এক পা`) and `/\bhalf\s+an\s+inch\b/i` (`আধ ইঞ্চি` vs. `এক ইঞ্চি`). There is no general fractional parser (`hundredths`, `thousandths`, `tenths`, `quarter`, `three-quarters`) and no unit-distortion check (`inch` $\rightarrow$ `শতাংশ`).
   - **No Deterministic Verbatim-Span Protection (`PPH-4.1`):**
     - Inspection of all `"verbatim"` occurrences in `lib/gemini-service.ts` (`L956, 1932, 3996, 4109, 4131`) and `lib/terminology.ts` (`L3856, 6238–8512`) confirms that verbatim handling exists **only** as LLM prompt instructions (`L956, 1932`), untargeted-sentence preservation during Stage 5 auto-heal (`L3996–4131`), and in-flight user-state reconciliation (`L6238–8512`). There is no deterministic pre/post-stage verbatim span extractor or restorer for ASCII/keyboard-mash tokens (`*]]]]]]77777ggggg*`).
   - **No `compound_headword_bleed` or Sibling Compound Disambiguation (`PPH-4.4`):**
     - `grep -rn "compound_headword_bleed" lib/ app/` returns `0` matches, and `lintParagraphTerminology` / `filterGlossaryForChunk` contain no sibling compound-noun collision or ungrounded glossary injection detector.
   - **No `DirectedAddressRule`, `hasTui`, or Directed 2nd-Person Pronoun Linter (`PPH-4.3`):**
     - `grep -rnE "DirectedAddressRule|hasTui" lib/ app/` returns `0` matches. Neither `lib/types.ts`, `lib/terminology.ts`, nor `lib/gemini-service.ts` contains speaker-to-addressee directed pronoun tracking or Stage 4 `তুমি`/`তুই`/`আপনি` drift reversion.
   - **No `colander`, `hemp`, or PPH-4 Equivalent Clusters in `KNOWN_EQUIVALENT_CLUSTERS` (`PPH-4.2`):**
     - Direct inspection of `KNOWN_EQUIVALENT_CLUSTERS` in `lib/terminology.ts` (`L163–198`) confirms it contains **only** the 8 pre-existing PPH-2 clusters: `lantern room`, `boat`, `mirror`, `chapter`, `school`, `lighthouse`, `keeper`, and `lantern`. Neither `colander` nor `hemp` (nor any other PPH-4 cluster) is present, and there is no numbered-term motif derivation (`seventy cold nights` $\rightarrow$ `fifty cold nights`) in `filterGlossaryForChunk`.
   - **No PPH-4.5A / 4.5B / 4.5C Sanitizers or Linters:**
     - `sanitizeStage4EditedParagraph` and `lintParagraphTerminology` contain no ungrounded inline `"X বা Y"` doublet collapser, no homophone/typo linter (`কফিতে`/`কাফে`, `ছাকু`/`চাকু`), and no contextual vocabulary linter (`dictated`, `lingered`, `temper`, `bone-dry heat`, `pls`, `founder`).

---

## 10. Consolidated Evidence Status Table Across All Baseline & Hardening Findings

| Finding / Record | Status / Value | Epistemic Label |
| :--- | :--- | :--- |
| **10 Frozen PPH-3 Files in `Pilot-1/PPH-4/baselines/pph3-frozen-files/`** | `10 / 10` match live `/app/applet/` and `pph3-source-manifest.json` (`1,569,885` bytes, `39,385` lines) | **`[Directly verified]`** |
| **Live `/app/applet/bun.lock` Hash & Size** | `90ad43a18985a8fbf6d08fcd6017d021b3134aa8ad6c13d11070880cf9cd0428` (`242,303` bytes, `2,122` lines; matches public repo) | **`[Directly verified]`** |
| **Pilot 1 Runner (`Pilot-1/diagnostics/run-pilot-1.ts`) Hash & Size** | `4a351bdad69a8120b864e9885f89e448ee8b758944391a0695749cfb8ae2c22e` (`25,678` bytes, `717` lines) | **`[Directly verified]`** |
| **`@google/genai` Declared Range & Resolved Installed Version** | Declared `"^2.32.0"` (`package.json:13`); resolved `"2.32.0"` (`bun.lock:122` & `node_modules/@google/genai/package.json`) | **`[Directly verified]`** |
| **Clean Lockfile Restore (`bun install --frozen-lockfile`)** | `887` packages installed in `3.42s` (`bun v1.4.4`), restoring `@google/genai@2.32.0` | **`[Independently reproduced]`** |
| **212 Legacy Unit Tests (`lib/chunker.test.ts` + `lib/terminology.test.ts`)** | `212 / 212` passing (`3,304.90 ms` on `Node v22.23.2`, `tsx v4.23.15` in clean restored dir; `3,243 ms` on `Node v24.22.1` by Muse from public repo) | **`[Independently reproduced]`** |
| **Set A (`0/27`) & Set B-SPEC (`0/18` pos, `18/18` neg) Pre-PPH-4 Baseline (`set-a-b-pre-pph4-baseline.json`)** | Recorded `2026-11-12T07:50:56Z` in `Pilot-1/PPH-4/baselines/set-a-b-pre-pph4-baseline.json`; not re-run during this hardening step | **`[Reported, not independently reproduced]`** |
| **Runner & Library Pipeline Parameters (`500` / `2` / `3` / `15` / `2` / `12`)** | `maxWordsPerChunk = 500`, `contextWindow = 2`, Stage 3 tail `3`, Stage 4 `windowSize = 15` (continuity `2`), Stage 5 `windowSize = 12` (once post-Stage 4, no auto-heal) | **`[Directly verified]`** |
| **Pilot 1 Isolated Test B `ModelExecutionRecord`** | `1` call: `gemini-3-flash-preview` $\rightarrow$ `gemini-3.1-flash-lite` (`fallbackTriggered: true`, `9,070 ms` in `pph3-test-b-isolated-result.json:142–154`) | **`[Directly verified]`** |
| **Pilot 1 Stories 01–05 Fallback Distribution (`10` primary / `66` fallback across `76` calls)** | Story-level totals recorded in `pilot-1-consolidated-metrics.md` (`L142, 286, 444, 554, 719`); raw `story-01..05-diagnostics.json` files absent; per-stage attribution in `pph3-model-config.json` is reported-in-config only | **`[Reported, not independently reproduced]`** |
| **No-Implementation Verification (`PPH-4.1`–`PPH-4.5`)** | `0` PPH-4 functions and `0` PPH-4 mechanisms present (verified by code and mechanism inspection; only pre-existing PPH-2 two-phrase `"half a step"` / `"half an inch"` check exists) | **`[Directly verified]`** |

---

## 11. Final Readiness Verdict

**`READY WITH DOCUMENTED LIMITATIONS`**

### Summary of Documented Limitations
1. **Cloud LLM Endpoint Non-Determinism:** The configured model identifiers (`gemini-3-flash-preview`, `gemini-3.1-flash-lite`, `gemini-3.8-flash`, `gemini-flash-latest`) are rolling/preview cloud endpoints called without pinned `temperature`/`seed` parameters. Exact bit-for-bit LLM output equivalence across different dates cannot be guaranteed; Protocol 3A mitigates this via interleaved per-story paired execution and non-comparable pair flagging (without retrying until parity).
2. **Historical Per-Story Raw `ModelExecutionRecord` Logs & Pre-PPH-4 Set A / Set B-SPEC Run:** While the `212/212` legacy test baseline is **`[Independently reproduced]`** and the `10/10` source files, `bun.lock`, and `run-pilot-1.ts` are **`[Directly verified]`** and durably archived in `Pilot-1/PPH-4/baselines/pph3-frozen-files/`, the historical Pilot 1 per-story fallback breakdown (`66/76` fallback calls) and the `set-a-b-pre-pph4-baseline.json` test results (`0/27`, `0/18`, `18/18`) carry the **`[Reported, not independently reproduced]`** label until Set A and Set B-SPEC are re-executed during PPH-4 verification.

Stopping here and awaiting separate, explicit authorization before any `PPH-4.1` implementation begins.
