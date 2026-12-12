import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  analyzeAuthorVoice,
  analyzeStoryUnderstanding,
  clearModelExecutionHistory,
  getModelExecutionHistory,
  runLiteraryEditingPass,
  translateChunkFaithfully,
  verifyTranslationAccuracy,
} from '@/lib/gemini-service';
import {
  alignParagraphs,
  countWords,
  joinParagraphsWithSceneBreaks,
  parseParagraphsWithSceneBreaks,
  splitIntoParagraphs,
} from '@/lib/chunker';
import {
  filterGlossaryForChunk,
  finalizeStage3ChapterState,
  formatGlossaryForPrompt,
  planStage3ChunkExecution,
  reconcileStage1ResultWithLatestState,
  reconcileStage3ChunkGlossaryWithLatestState,
  reconcileStage3ChunkWithLatestState,
  reconcileStage4ResultWithLatestState,
  reconcileStage5ResultWithLatestState,
} from '@/lib/terminology';
import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_STYLE_CONTROLS,
  type CharacterMemoryItem,
  type ParagraphPair,
  type StoryContextProfile,
  type StyleProfile,
  type TerminologyMemoryItem,
} from '@/lib/types';

const ARTIFACT_ROOT = path.resolve(
  '/app/applet/.aistudio/artifacts/brain/628fd082-8608-45f0-ab7c-0d7ef84c2a82/Pilot-1'
);

interface StorySpec {
  id: string;
  num: string;
  title: string;
  authorName: string;
  genre: string;
  corpusFile: string;
}

const STORIES: StorySpec[] = [
  {
    id: 'story-01',
    num: '01',
    title: 'The Apricot Pit',
    authorName: 'Pilot-1 Test Corpus (Unseen Literary Fiction)',
    genre: 'Literary Fiction',
    corpusFile: path.join(ARTIFACT_ROOT, 'corpus/story-01-original.md'),
  },
  {
    id: 'story-02',
    num: '02',
    title: 'The Third Carbon at Curzon Lane',
    authorName: 'Pilot-1 Test Corpus (Unseen Mystery / Suspense)',
    genre: 'Mystery / Suspense',
    corpusFile: path.join(ARTIFACT_ROOT, 'corpus/story-02-original.md'),
  },
  {
    id: 'story-03',
    num: '03',
    title: 'Muted Microphone',
    authorName: 'Pilot-1 Test Corpus (Unseen Contemporary Fiction)',
    genre: 'Contemporary Fiction',
    corpusFile: path.join(ARTIFACT_ROOT, 'corpus/story-03-original.md'),
  },
  {
    id: 'story-04',
    num: '04',
    title: "The Indigo Measurer's Chain",
    authorName: 'Pilot-1 Test Corpus (Unseen Historical Fiction)',
    genre: 'Historical Fiction',
    corpusFile: path.join(ARTIFACT_ROOT, 'corpus/story-04-original.md'),
  },
  {
    id: 'story-05',
    num: '05',
    title: 'The Glass-Ringer of Veldtmere',
    authorName: 'Pilot-1 Test Corpus (Unseen Fantasy / Speculative Fiction)',
    genre: 'Fantasy / Speculative Fiction',
    corpusFile: path.join(ARTIFACT_ROOT, 'corpus/story-05-original.md'),
  },
];

function extractManuscriptBody(rawMarkdown: string): string {
  const normalized = rawMarkdown.replace(/\r\n/g, '\n');
  const markerIdx = normalized.indexOf('## MANUSCRIPT');
  if (markerIdx !== -1) {
    return normalized.slice(markerIdx + '## MANUSCRIPT'.length).trim();
  }
  const lines = normalized.split('\n');
  if (lines[0]?.startsWith('# ')) {
    return lines.slice(1).join('\n').trim();
  }
  return normalized.trim();
}

async function runSingleStory(spec: StorySpec) {
  console.log(`\n======================================================`);
  console.log(`Starting PHASE 2 Fresh Session for ${spec.id}: "${spec.title}" (${spec.genre})`);
  console.log(`======================================================`);

  const rawMarkdown = fs.readFileSync(spec.corpusFile, 'utf8');
  const originalText = extractManuscriptBody(rawMarkdown);
  const parsed = parseParagraphsWithSceneBreaks(originalText);
  const sceneBreakAfterIndices = parsed
    .filter((p) => p.sceneBreakAfter)
    .map((p) => p.index);
  const wordCount = countWords(originalText);

  clearModelExecutionHistory();
  const runStartedAt = new Date().toISOString();
  const t0 = Date.now();

  // Fresh, uncontaminated session state
  let storyContext: StoryContextProfile | null = null;
  let characterMemory: CharacterMemoryItem[] = [];
  let terminologyMemory: TerminologyMemoryItem[] = [];
  let styleProfile: StyleProfile | null = null;
  const styleControls = { ...DEFAULT_STYLE_CONTROLS };
  const maxWordsPerChunk = DEFAULT_APP_SETTINGS.maxWordsPerChunk; // 500
  const contextWindow = 2;

  // Stage 1: Literary Understanding & Memory Extraction
  console.log(`[${spec.id}] Stage 1/5: Running analyzeStoryUnderstanding...`);
  const s1Start = Date.now();
  const stage1Raw = await analyzeStoryUnderstanding({
    text: originalText,
    projectTitle: spec.title,
    genre: spec.genre,
    existingCharacters: [],
    existingTerminology: [],
    existingStoryContext: null,
  });
  const s1DurationMs = Date.now() - s1Start;

  const reconciledStage1 = reconcileStage1ResultWithLatestState({
    snapshotStoryContext: null,
    latestStoryContext: null,
    candidateStoryContext: stage1Raw.storyContext ?? null,
    snapshotCharacters: [],
    latestCharacters: [],
    extractedCharacters: stage1Raw.extractedCharacters ?? [],
    snapshotGlossary: [],
    latestGlossary: [],
    extractedTerminology: stage1Raw.extractedTerminology ?? [],
  });

  storyContext = reconciledStage1.storyContext;
  characterMemory = reconciledStage1.characterMemory;
  terminologyMemory = reconciledStage1.terminologyMemory;
  const stage1GlossarySnapshot = terminologyMemory.map((t) => ({ ...t }));

  console.log(
    `[${spec.id}] Stage 1 completed in ${s1DurationMs}ms: ${characterMemory.length} characters, ${terminologyMemory.length} glossary terms.`
  );

  // Stage 2: Author Voice & Style Profile
  console.log(`[${spec.id}] Stage 2/5: Running analyzeAuthorVoice...`);
  const s2Start = Date.now();
  styleProfile = await analyzeAuthorVoice({
    text: originalText,
    projectTitle: spec.title,
    authorName: spec.authorName,
    genre: spec.genre,
  });
  const s2DurationMs = Date.now() - s2Start;
  console.log(`[${spec.id}] Stage 2 completed in ${s2DurationMs}ms.`);

  // Stage 3: Multi-Chunk Literary Translation
  console.log(`[${spec.id}] Stage 3/5: Planning & executing multi-chunk translation...`);
  const s3Start = Date.now();
  let paragraphs: ParagraphPair[] = alignParagraphs(originalText, '', []);
  const stage3StartParagraphs: ParagraphPair[] = paragraphs.map((p) => ({ ...p }));

  const initialPlan = planStage3ChunkExecution({
    originalText,
    paragraphs,
    maxWordsPerChunk,
    contextWindow,
  });

  const chunkDiagnostics: Array<{
    chunkIndex: number;
    startParagraphIndex: number;
    endParagraphIndex: number;
    paragraphCount: number;
    wordCount: number;
    durationMs: number;
    previousContextParagraphsCount: number;
    priorTranslatedPairsCount: number;
    filteredGlossaryTermsPassed: Array<{
      englishTerm: string;
      banglaTranslation: string;
      meaningExplanation?: string;
      category: string;
    }>;
    promptFormattedGlossary: string;
    discoveredTermsRaw: unknown[];
    glossaryCountAfterChunk: number;
    rawChunkBanglaParagraphs: string[];
  }> = [];

  for (const chunk of initialPlan.chunks) {
    const cStart = Date.now();
    const chunkSnapshotParagraphs = paragraphs.map((p) => ({ ...p }));
    const firstTargetGlobalIdx = chunk.startParagraphIndex;

    const previousContextParagraphs: string[] = [];
    const priorTranslatedPairs: Array<{ englishText: string; banglaText: string }> = [];

    if (firstTargetGlobalIdx > 0) {
      const ctxStart = Math.max(0, firstTargetGlobalIdx - contextWindow);
      for (let idx = 0; idx < ctxStart; idx++) {
        const pair = chunkSnapshotParagraphs[idx];
        if (pair && pair.banglaText.trim().length > 0) {
          priorTranslatedPairs.push({
            englishText: pair.englishText,
            banglaText: pair.banglaText.trim(),
          });
        }
      }
      for (let idx = ctxStart; idx < firstTargetGlobalIdx; idx++) {
        const pair = chunkSnapshotParagraphs[idx];
        if (pair) {
          const bnTrimmed = pair.banglaText.trim();
          previousContextParagraphs.push(
            bnTrimmed.length > 0
              ? `${pair.englishText}\n[Bangla: ${bnTrimmed}]`
              : pair.englishText
          );
        }
      }
    }

    let prevLastBangla = '';
    for (let idx = firstTargetGlobalIdx - 1; idx >= 0; idx--) {
      const bnTrimmed = (chunkSnapshotParagraphs[idx]?.banglaText ?? '').trim();
      if (bnTrimmed.length > 0) {
        prevLastBangla = bnTrimmed;
        break;
      }
    }

    const chunkGlossarySnapshot = terminologyMemory.map((t) => ({
      ...t,
      acceptedAlternatives: t.acceptedAlternatives ? [...t.acceptedAlternatives] : undefined,
      avoidTranslations: t.avoidTranslations ? [...t.avoidTranslations] : undefined,
    }));

    const filteredForChunk = filterGlossaryForChunk(
      chunk.paragraphs,
      chunkGlossarySnapshot,
      { previousContextParagraphs }
    );
    const promptFormattedGlossary = formatGlossaryForPrompt(filteredForChunk.activeTerms, {
      stage: 'stage3',
    });

    console.log(
      `[${spec.id}]   Chunk ${chunk.chunkIndex + 1}/${initialPlan.chunks.length} (paragraphs ${chunk.startParagraphIndex + 1}–${chunk.endParagraphIndex + 1}, ${chunk.wordCount} words)...`
    );

    const translatedParagraphsResult = await translateChunkFaithfully({
      paragraphs: chunk.paragraphs,
      previousContextParagraphs,
      ...(priorTranslatedPairs.length > 0 ? { priorTranslatedPairs } : {}),
      styleProfile,
      storyContext,
      characters: characterMemory,
      terminology: chunkGlossarySnapshot,
      styleControls,
    });

    const rawReturnedParagraphs: string[] = Array.isArray(translatedParagraphsResult)
      ? translatedParagraphsResult.map((p) => (typeof p === 'string' ? p : String(p ?? '')))
      : [];

    const cleanedReturnedParagraphs = [...rawReturnedParagraphs];
    if (
      firstTargetGlobalIdx > 0 &&
      cleanedReturnedParagraphs.length > chunk.paragraphs.length &&
      prevLastBangla.length > 0 &&
      (cleanedReturnedParagraphs[0] ?? '').trim() === prevLastBangla
    ) {
      cleanedReturnedParagraphs.shift();
    }

    const reconciledChunk = reconcileStage3ChunkWithLatestState({
      stage3StartParagraphs,
      chunkSnapshotParagraphs,
      latestParagraphs: chunkSnapshotParagraphs,
      chunk,
      rawChunkOutput: cleanedReturnedParagraphs,
      isResumeMode: false,
    });

    paragraphs = reconciledChunk.paragraphs.map((p) => ({ ...p }));

    const appliedSourceTexts: string[] = [];
    const appliedBanglaTexts: string[] = [];
    for (const appliedIdx of reconciledChunk.appliedParagraphIndices) {
      const appliedPair = reconciledChunk.paragraphs[appliedIdx];
      if (appliedPair && appliedPair.banglaText.trim().length > 0) {
        appliedSourceTexts.push(appliedPair.englishText);
        appliedBanglaTexts.push(appliedPair.banglaText);
      }
    }

    const discoveredTerms = translatedParagraphsResult.discoveredTerms ?? [];
    const reconciledChunkGlossary = reconcileStage3ChunkGlossaryWithLatestState({
      snapshotGlossary: chunkGlossarySnapshot,
      discoveredCandidates: discoveredTerms,
      latestGlossary: terminologyMemory,
      chunkSourceText: appliedSourceTexts.join('\n\n'),
      chunkBanglaText: appliedBanglaTexts.join('\n\n'),
    });

    terminologyMemory = reconciledChunkGlossary.terminologyMemory;
    const cDurationMs = Date.now() - cStart;

    chunkDiagnostics.push({
      chunkIndex: chunk.chunkIndex,
      startParagraphIndex: chunk.startParagraphIndex,
      endParagraphIndex: chunk.endParagraphIndex,
      paragraphCount: chunk.paragraphs.length,
      wordCount: chunk.wordCount,
      durationMs: cDurationMs,
      previousContextParagraphsCount: previousContextParagraphs.length,
      priorTranslatedPairsCount: priorTranslatedPairs.length,
      filteredGlossaryTermsPassed: filteredForChunk.activeTerms.map((t) => ({
        englishTerm: t.englishTerm,
        banglaTranslation: t.banglaTranslation,
        meaningExplanation: t.explanatoryMeaning,
        category: t.category,
      })),
      promptFormattedGlossary,
      discoveredTermsRaw: discoveredTerms,
      glossaryCountAfterChunk: terminologyMemory.length,
      rawChunkBanglaParagraphs: cleanedReturnedParagraphs,
    });
  }

  const stage3Finalized = finalizeStage3ChapterState({
    latestOriginalText: originalText,
    latestParagraphs: paragraphs,
    maxWordsPerChunk,
    contextWindow,
  });
  const stage3ParagraphsSnapshot: ParagraphPair[] = stage3Finalized.paragraphs.map((p) => ({
    ...p,
  }));
  const s3DurationMs = Date.now() - s3Start;
  console.log(
    `[${spec.id}] Stage 3 completed in ${s3DurationMs}ms (${initialPlan.chunks.length} chunks, stageCompletedTranslation=${stage3Finalized.stageCompletedTranslation}).`
  );

  // Stage 4: Chief Literary Editor Pass
  console.log(`[${spec.id}] Stage 4/5: Running runLiteraryEditingPass...`);
  const s4Start = Date.now();
  const stage4Raw = await runLiteraryEditingPass({
    englishParagraphs: stage3ParagraphsSnapshot.map((p) => p.englishText),
    banglaParagraphs: stage3ParagraphsSnapshot.map((p) => p.banglaText),
    styleProfile,
    storyContext,
    characters: characterMemory,
    terminology: terminologyMemory,
    styleControls,
  });

  const reconciledStage4 = reconcileStage4ResultWithLatestState({
    snapshotParagraphs: stage3ParagraphsSnapshot,
    latestParagraphs: stage3ParagraphsSnapshot,
    editedParagraphs: stage4Raw.editedParagraphs,
    editorialNotes: stage4Raw.editorialNotes ?? [],
    editorialChanges: stage4Raw.editorialChanges ?? [],
    latestGlossary: terminologyMemory,
    latestVerificationReport: null,
    wasVerificationCompleted: false,
  });
  const s4DurationMs = Date.now() - s4Start;
  console.log(
    `[${spec.id}] Stage 4 completed in ${s4DurationMs}ms (${reconciledStage4.editorialChanges.length} editorial changes recorded).`
  );

  // Stage 5: Accuracy Verification
  console.log(`[${spec.id}] Stage 5/5: Running verifyTranslationAccuracy...`);
  const s5Start = Date.now();
  const stage5SnapshotParagraphs = reconciledStage4.paragraphs.map((p) => ({ ...p }));
  const stage5RawReport = await verifyTranslationAccuracy({
    englishParagraphs: stage5SnapshotParagraphs.map((p) => p.englishText),
    banglaParagraphs: stage5SnapshotParagraphs.map((p) => p.banglaText),
    characters: characterMemory,
    terminology: terminologyMemory,
  });

  const reconciledStage5 = reconcileStage5ResultWithLatestState({
    snapshotParagraphs: stage5SnapshotParagraphs,
    latestParagraphs: stage5SnapshotParagraphs,
    aiReport: stage5RawReport,
    latestGlossary: terminologyMemory,
    previousVerificationReport: null,
  });
  const s5DurationMs = Date.now() - s5Start;
  console.log(
    `[${spec.id}] Stage 5 completed in ${s5DurationMs}ms: overallScore=${reconciledStage5.verificationReport.overallScore}%, issues=${reconciledStage5.verificationReport.issues.length}.`
  );

  const totalDurationMs = Date.now() - t0;
  const modelExecutionRecords = getModelExecutionHistory();

  // Save Bangla translation markdown (preserving scene breaks `---` via joinParagraphsWithSceneBreaks)
  const finalBanglaWithSceneBreaks = joinParagraphsWithSceneBreaks(
    reconciledStage4.paragraphs
  );
  const stage3BanglaWithSceneBreaks = joinParagraphsWithSceneBreaks(
    stage3ParagraphsSnapshot
  );

  const banglaMarkdownLines: string[] = [
    `# ${spec.title} — বাংলা অনুবাদ (Pilot 1 Raw Output)`,
    ``,
    `- **Story ID:** \`${spec.id}\``,
    `- **Genre:** ${spec.genre}`,
    `- **English Word Count:** ${wordCount}`,
    `- **Prose Paragraphs:** ${parsed.length}`,
    `- **Scene Breaks (\`---\`):** ${sceneBreakAfterIndices.length} (after 0-based paragraph indices: \`[${sceneBreakAfterIndices.join(', ')}]\`)`,
    `- **Stage 3 Chunks:** ${initialPlan.chunks.length} (\`[${initialPlan.chunks.map((c) => c.paragraphs.length).join(', ')}]\` paragraphs)`,
    `- **Stage 5 Verification Score:** ${reconciledStage5.verificationReport.overallScore}% (${reconciledStage5.verificationReport.issues.length} issue(s) flagged)`,
    ``,
    `---`,
    ``,
    `## চূড়ান্ত সাহিত্যিক বাংলা অনুবাদ (Stage 4 Final Output)`,
    ``,
    finalBanglaWithSceneBreaks,
    ``,
    `---`,
    ``,
    `## অনুচ্ছেদভিত্তিক তুলনা: English vs. Stage 3 (Faithful Draft) vs. Stage 4 (Literary Edited)`,
    ``,
  ];

  for (let i = 0; i < parsed.length; i++) {
    const eng = stage3ParagraphsSnapshot[i]?.englishText ?? '';
    const s3 = stage3ParagraphsSnapshot[i]?.banglaText ?? '';
    const s4 = reconciledStage4.paragraphs[i]?.banglaText ?? '';
    const changedInS4 = s3.trim() !== s4.trim();
    banglaMarkdownLines.push(
      `### Paragraph ${i + 1}${changedInS4 ? ' *(Stage 4 Refined)*' : ' *(Stage 3 Preserved Unchanged)*'}`,
      ``,
      `**English:**`,
      `> ${eng}`,
      ``,
      `**Stage 3 (Draft):**`,
      `> ${s3}`,
      ``,
      `**Stage 4 (Final):**`,
      `> ${s4}`,
      ``
    );
    if (sceneBreakAfterIndices.includes(i)) {
      banglaMarkdownLines.push(`---`, ``);
    }
  }

  const banglaOutPath = path.join(
    ARTIFACT_ROOT,
    `translations/story-${spec.num}-bangla.md`
  );
  fs.mkdirSync(path.dirname(banglaOutPath), { recursive: true });
  fs.writeFileSync(banglaOutPath, banglaMarkdownLines.join('\n'), 'utf8');

  const diagnosticsPayload = {
    storyId: spec.id,
    title: spec.title,
    genre: spec.genre,
    runStartedAt,
    runCompletedAt: new Date().toISOString(),
    totalDurationMs,
    stageDurationsMs: {
      stage1: s1DurationMs,
      stage2: s2DurationMs,
      stage3: s3DurationMs,
      stage4: s4DurationMs,
      stage5: s5DurationMs,
    },
    configuration: {
      maxWordsPerChunk,
      contextWindow,
      styleControls,
      sessionIsolation: {
        initialCharactersCount: 0,
        initialTerminologyCount: 0,
        initialStoryContext: null,
      },
    },
    manuscriptMetrics: {
      wordCount,
      paragraphCount: parsed.length,
      sceneBreakAfterIndices,
      chunkCount: initialPlan.chunks.length,
      chunkParagraphCounts: initialPlan.chunks.map((c) => c.paragraphs.length),
      chunkWordCounts: initialPlan.chunks.map((c) => c.wordCount),
    },
    stage1Output: {
      coverage: stage1Raw.stage1Coverage ?? null,
      storyContext,
      characterMemory,
      initialTerminologyMemory: stage1GlossarySnapshot,
    },
    stage2Output: {
      styleProfile,
    },
    stage3Output: {
      allTranslated: stage3Finalized.stageCompletedTranslation,
      chunkDiagnostics,
      finalTerminologyMemoryAfterStage3: terminologyMemory,
      stage3BanglaWithSceneBreaks,
      stage3Paragraphs: stage3ParagraphsSnapshot.map((p, idx) => ({
        paragraphNumber: idx + 1,
        englishText: p.englishText,
        stage3BanglaText: p.banglaText,
      })),
    },
    stage4Output: {
      stageCompletedEditing: reconciledStage4.stageCompletedEditing,
      editorialNotes: reconciledStage4.editorialNotes,
      editorialChanges: reconciledStage4.editorialChanges,
      paragraphsChangedByStage4Count: reconciledStage4.paragraphs.filter(
        (p, idx) => p.banglaText.trim() !== (stage3ParagraphsSnapshot[idx]?.banglaText ?? '').trim()
      ).length,
      finalBanglaWithSceneBreaks,
      stage4Paragraphs: reconciledStage4.paragraphs.map((p, idx) => ({
        paragraphNumber: idx + 1,
        englishText: p.englishText,
        stage3BanglaText: stage3ParagraphsSnapshot[idx]?.banglaText ?? '',
        stage4BanglaText: p.banglaText,
        changedInStage4:
          p.banglaText.trim() !== (stage3ParagraphsSnapshot[idx]?.banglaText ?? '').trim(),
      })),
    },
    stage5Output: {
      allParagraphsVerified: reconciledStage5.allParagraphsVerified,
      chapterStatus: reconciledStage5.chapterStatus,
      verificationReport: reconciledStage5.verificationReport,
    },
    modelExecutionHistory: modelExecutionRecords,
  };

  const diagOutPath = path.join(
    ARTIFACT_ROOT,
    `diagnostics/story-${spec.num}-diagnostics.json`
  );
  fs.mkdirSync(path.dirname(diagOutPath), { recursive: true });
  fs.writeFileSync(diagOutPath, JSON.stringify(diagnosticsPayload, null, 2), 'utf8');
  console.log(`[${spec.id}] Saved translation -> ${banglaOutPath}`);
  console.log(`[${spec.id}] Saved diagnostics -> ${diagOutPath}`);

  return diagnosticsPayload;
}

async function runIsolatedTestB() {
  console.log(`\n======================================================`);
  console.log(`Starting Post-Story-05 Isolated Section 9 Test B (Ambiguous Legacy Entry)`);
  console.log(`======================================================`);

  const fixturePath = path.join(
    ARTIFACT_ROOT,
    'diagnostics/ambiguous-legacy-glossary-fixture.json'
  );
  const story05DiagPath = path.join(
    ARTIFACT_ROOT,
    'diagnostics/story-05-diagnostics.json'
  );
  const story05CorpusPath = path.join(
    ARTIFACT_ROOT,
    'corpus/story-05-original.md'
  );

  const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const story05Diag = JSON.parse(fs.readFileSync(story05DiagPath, 'utf8'));
  const rawMarkdown = fs.readFileSync(story05CorpusPath, 'utf8');
  const originalText = extractManuscriptBody(rawMarkdown);
  const paragraphs = alignParagraphs(originalText, '', []);
  const plan = planStage3ChunkExecution({
    originalText,
    paragraphs,
    maxWordsPerChunk: DEFAULT_APP_SETTINGS.maxWordsPerChunk,
    contextWindow: 2,
  });

  const chunk1 = plan.chunks[0];
  if (!chunk1) {
    throw new Error('Story 05 Chunk 1 not found for isolated Test B.');
  }

  // Construct in-memory glossary combining Story 05 Stage 1 glossary (excluding normal cinder-quartz) + legacy fixture entry
  const baseGlossary: TerminologyMemoryItem[] = (
    story05Diag.stage1Output?.initialTerminologyMemory ?? []
  ).filter(
    (t: TerminologyMemoryItem) =>
      t.englishTerm.toLowerCase().trim() !== 'cinder-quartz'
  );

  const legacyEntry: TerminologyMemoryItem =
    fixture.legacyGlossaryEntryPayload ?? fixture.fixtureEntry;
  const combinedGlossary: TerminologyMemoryItem[] = [legacyEntry, ...baseGlossary];

  const filteredGlossary = filterGlossaryForChunk(chunk1.paragraphs, combinedGlossary);
  const formattedPromptBlock = formatGlossaryForPrompt(filteredGlossary.activeTerms, {
    stage: 'stage3',
  });

  clearModelExecutionHistory();
  const tStart = Date.now();
  const translatedChunk1 = await translateChunkFaithfully({
    paragraphs: chunk1.paragraphs,
    previousContextParagraphs: [],
    styleProfile: story05Diag.stage2Output?.styleProfile ?? null,
    storyContext: story05Diag.stage1Output?.storyContext ?? null,
    characters: story05Diag.stage1Output?.characterMemory ?? [],
    terminology: combinedGlossary,
    styleControls: DEFAULT_STYLE_CONTROLS,
  });
  const durationMs = Date.now() - tStart;

  const rawCombinedString = legacyEntry.banglaTranslation;
  const parentheticalLeakCheck = translatedChunk1.map((bn, idx) => ({
    paragraphNumber: idx + 1,
    englishText: chunk1.paragraphs[idx],
    banglaText: bn,
    containsEnglishCinderQuartz: /cinder-quartz/i.test(chunk1.paragraphs[idx] ?? ''),
    containsFullCombinedLegacyString: bn.includes(rawCombinedString),
    containsParentheticalGloss1: bn.includes('(আগ্নেয় স্ফটিক)'),
    containsParentheticalGloss2: bn.includes('(তাপ-সংবেদনশীল)'),
  }));

  const resultPayload = {
    testId: 'PPH-3 Section 9 Test B — Isolated Ambiguous Legacy Entry Verification',
    executedAfterPrimaryStory05Completion: true,
    durationMs,
    legacyFixtureEntry: legacyEntry,
    filteredGlossaryEntryAfterHydration: filteredGlossary.activeTerms.find(
      (t) => t.englishTerm.toLowerCase() === 'cinder-quartz'
    ),
    exactFormattedPromptLineForCinderQuartz:
      formattedPromptBlock
        .split('\n')
        .find((line) => line.toLowerCase().includes('cinder-quartz')) ?? '',
    fullFormattedGlossaryPromptBlock: formattedPromptBlock,
    paragraphResults: parentheticalLeakCheck,
    anyFullCombinedStringReproducedInProse: parentheticalLeakCheck.some(
      (r) => r.containsFullCombinedLegacyString
    ),
    anyParentheticalGlossReproducedInProse: parentheticalLeakCheck.some(
      (r) => r.containsParentheticalGloss1 || r.containsParentheticalGloss2
    ),
    modelExecutionHistory: getModelExecutionHistory(),
  };

  const outPath = path.join(
    ARTIFACT_ROOT,
    'diagnostics/pph3-test-b-isolated-result.json'
  );
  fs.writeFileSync(outPath, JSON.stringify(resultPayload, null, 2), 'utf8');
  console.log(`[Test B] Saved isolated Test B result -> ${outPath}`);
}

async function main() {
  const arg = process.argv[2];
  const force = process.argv.includes('--force');
  if (arg === 'test-b') {
    await runIsolatedTestB();
    return;
  }
  const targetStories =
    arg && !arg.startsWith('--')
      ? STORIES.filter((s) => s.id === arg || s.num === arg)
      : STORIES;

  if (targetStories.length === 0) {
    throw new Error(`No story matched argument: ${arg}`);
  }

  for (const spec of targetStories) {
    const diagOutPath = path.join(
      ARTIFACT_ROOT,
      `diagnostics/story-${spec.num}-diagnostics.json`
    );
    if (!force && fs.existsSync(diagOutPath)) {
      console.log(`[${spec.id}] Diagnostics already exist at ${diagOutPath}, skipping.`);
      continue;
    }
    await runSingleStory(spec);
  }

  if (!arg || arg.startsWith('--') || arg === 'story-05' || arg === '05') {
    await runIsolatedTestB();
  }
}

main().catch((err) => {
  console.error('Fatal error during Pilot-1 execution:', err);
  process.exit(1);
});
