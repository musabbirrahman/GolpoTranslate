import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type {
  CharacterMemoryItem,
  DirectedAddressRule,
  ParagraphPair,
  TerminologyMemoryItem,
  VerificationReport,
} from './types';
import { DEFAULT_STYLE_CONTROLS } from './types';
import {
  buildEffectiveGlossaryWithCharacters,
  detectDriftedBanglaNameVariant,
  isCoverageHardIssue,
  lintChapterCoverage,
  lintChapterNumericalConsistency,
  lintChapterRegisterAndKinship,
  lintParagraphAddedDetailsAndTone,
  lintParagraphOddsDatesAndDigits,
  mergeAndDeduplicateDirectedAddressRules,
  mergeVerificationReportWithTerminologyLint,
  reconcileStage5ResultWithLatestState,
} from './terminology';
import {
  refineSingleParagraph,
  runLiteraryEditingPass,
  translateChunkFaithfully,
  verifyTranslationAccuracy,
} from './gemini-service';
import VerificationAndEditorialPanel from '../components/VerificationAndEditorialPanel';

const STUDIO_CHARACTERS: CharacterMemoryItem[] = [
  {
    id: 'char-sue',
    englishName: 'Sue',
    banglaName: 'সু',
    relationships: 'Close artist friend and caretaker of Johnsy',
    pronouns: 'She/Her (সে/তার)',
    personality: 'Warm, caring, practical',
    speakingStyle: 'Addresses Johnsy with তুমি (singular)',
    notes: '',
  },
  {
    id: 'char-johnsy',
    englishName: 'Johnsy',
    banglaName: 'জনসি',
    relationships: 'Young artist ill with pneumonia',
    pronouns: 'She/Her (সে/তার)',
    personality: 'Frail, discouraged',
    speakingStyle: 'Addresses Sue with তুমি (singular)',
    notes: '',
  },
  {
    id: 'char-behrman',
    englishName: 'Behrman',
    banglaName: 'বেয়ারম্যান',
    relationships: 'Old painter living downstairs',
    pronouns: 'He/Him (তিনি/তাঁর)',
    personality: 'Gruff, fiercely protective',
    speakingStyle: 'Rough, blunt spoken Bangla',
    notes: 'Locked spelling: বেয়ারম্যান',
  },
];

const STUDIO_GLOSSARY: TerminologyMemoryItem[] = [
  {
    id: 'term-behrman',
    englishTerm: 'Behrman',
    banglaTranslation: 'বেয়ারম্যান',
    acceptedAlternatives: [],
    avoidTranslations: ['বেহরমান'],
    category: 'name',
    notes: 'Locked proper name spelling from Part 1',
    source: 'user',
    lockedByUser: true,
    allowInflections: true,
  },
];

const STUDIO_RULES: DirectedAddressRule[] = [
  {
    speaker: 'Sue',
    addressee: 'Johnsy',
    defaultRegister: 'তুমি',
    imperativeVerbTier: 'tumi',
    grammaticalNumber: 'singular',
    lockedByUser: true,
    authorityLevel: 'A',
  },
];

test('Acceptance Test 1: Seeded-error test flags all 7 known failure types with exact paragraphs and renders hard flags before audit score', () => {
  const paragraphs: ParagraphPair[] = [
    // Paragraph 1 (index 0): Clean baseline
    {
      index: 0,
      englishText:
        'Sue stood by the narrow window of the studio and stirred the hot broth carefully. "You will feel stronger soon," Sue said softly.',
      banglaText:
        'সু স্টুডিওর সরু জানালার পাশে দাঁড়িয়ে গরম ঝোলটা সাবধানে নাড়ছিল। "তুমি শিগগিরই আরেকটু জোর পাবে," সু নরম গলায় বলল।',
    },
    // Paragraph 2 (index 1): SEEDED ERROR #1 — Dropped sentence (teasing/comparison line removed)
    {
      index: 1,
      englishText:
        'The studio sat at the top of a squatty, three-story brick house near the alley. A new building rose across the yard, blocking the old street-car view that Sue used to tease Johnsy about every morning. She smoothed the quilt without making a sound.',
      banglaText:
        'গলির কাছে তিন তলা পুরোনো ইটের বাড়ির ওপরতলায় ছিল ওদের স্টুডিওটা। সে নিঃশব্দে কম্বলটা ঠিক করে দিল।',
    },
    // Paragraph 3 (index 2): SEEDED ERROR #2 — Duplicated paragraph (copies Paragraph 2 Bangla)
    {
      index: 2,
      englishText:
        'Outside in the November rain, cold gusts rattled the shutter latches all afternoon. The doctor packed his leather bag and stepped carefully onto the creaking landing.',
      banglaText:
        'গলির কাছে তিন তলা পুরোনো ইটের বাড়ির ওপরতলায় ছিল ওদের স্টুডিওটা। সে নিঃশব্দে কম্বলটা ঠিক করে দিল।',
    },
    // Paragraph 4 (index 3): SEEDED ERROR #3 — Flipped odds expression ("Ten to one" -> "সম্ভাবনা দশে এক")
    {
      index: 3,
      englishText:
        'Ten to one she pulls through if she only wants to live, the doctor told Sue on the stairs.',
      banglaText:
        'সিঁড়িতে দাঁড়িয়ে ডাক্তার সু-কে বললেন, সে শুধু বাঁচতে চাইলে সুস্থ হওয়ার সম্ভাবনা দশে এক।',
    },
    // Paragraph 5 (index 4): SEEDED ERROR #4 — Wrong name spelling (Behrman -> বেহরমান instead of locked বেয়ারম্যান)
    {
      index: 4,
      englishText:
        'Downstairs, old Behrman sat beside his blank canvas in the dimly lit room.',
      banglaText:
        'নিচতলায় আবছা আলোয় বুড়ো বেহরমান তাঁর খালি ক্যানভাসের পাশে বসে ছিলেন।',
    },
    // Paragraph 6 (index 5): SEEDED ERROR #5 — Pronoun/register shift (locked Sue -> Johnsy তুমি shifted to আপনি)
    {
      index: 5,
      englishText:
        'Sue leaned over the iron bed. "Why are you counting backward again?" Sue asked.',
      banglaText:
        'সু লোহার খাটের ওপর ঝুঁকে পড়ল। "আপনি আবার উল্টো করে গুনছেন কেন?" সু জিজ্ঞেস করল।',
    },
    // Paragraph 7 (index 6): SEEDED ERROR #6 — Added detail (সবুজ added when English has no "green")
    {
      index: 6,
      englishText:
        'Only one solitary leaf still clung to the ivy vine on the brick wall across the alley.',
      banglaText:
        'গলির ওপারের ইটের দেওয়ালে আইভি লতায় তখনো কেবল একটি সবুজ পাতা ঝুলে ছিল।',
    },
    // Paragraph 8 (index 7): SEEDED ERROR #7 — Garbled digit string ("84729" -> "৮৪৭৯২")
    {
      index: 7,
      englishText:
        'She looked at the medicine label numbered "84729" and set the bottle on the tray.',
      banglaText:
        'সে "৮৪৭৯২" নম্বর লেখা ওষুধের লেবেলটার দিকে তাকিয়ে বোতলটা ট্রেতে নামিয়ে রাখল।',
    },
  ];

  // Naive Stage 5 AI report that completely missed everything and claimed 94%!
  const naiveAiReport: VerificationReport = {
    overallScore: 94,
    fidelitySummary: 'Looks fluent and readable.',
    isComplete: true,
    checkedAt: '2026-12-26T10:00:00.000Z',
    issues: [],
  };

  const merged = mergeVerificationReportWithTerminologyLint({
    aiReport: naiveAiReport,
    paragraphs,
    terminology: STUDIO_GLOSSARY,
    characters: STUDIO_CHARACTERS,
    directedAddressRules: STUDIO_RULES,
    mode: 'stage5_full',
  });

  const findForParagraph = (pNumber: number, predicate: (iss: (typeof merged.issues)[number]) => boolean) =>
    merged.issues.find((i) => i.paragraphIndex === pNumber - 1 && predicate(i));

  const checks = [
    {
      label: 'Dropped sentence (street-car/new-building line)',
      expectedParagraph: 2,
      match: findForParagraph(2, (i) => i.termId === 'coverage:dropped_sentence'),
    },
    {
      label: 'Duplicated paragraph (copies Paragraph 2)',
      expectedParagraph: 3,
      match: findForParagraph(3, (i) => i.termId === 'coverage:duplicated_paragraph'),
    },
    {
      label: 'Flipped odds expression ("Ten to one" -> "সম্ভাবনা দশে এক")',
      expectedParagraph: 4,
      match: findForParagraph(4, (i) => i.termId === 'numerical:odds:10_to_1'),
    },
    {
      label: 'Wrong name spelling (Behrman -> "বেহরমান")',
      expectedParagraph: 5,
      match: findForParagraph(
        5,
        (i) => i.type === 'terminology' && i.detectedBanglaVariant === 'বেহরমান'
      ),
    },
    {
      label: 'Pronoun/register shift (তুমি -> আপনি)',
      expectedParagraph: 6,
      match: findForParagraph(
        6,
        (i) => i.type === 'character_reference' && i.severity === 'high'
      ),
    },
    {
      label: 'Added detail (early "সবুজ" absent in English)',
      expectedParagraph: 7,
      match: findForParagraph(7, (i) => i.termId === 'detail:added_color:সবুজ'),
    },
    {
      label: 'Garbled digit string ("84729" -> "৮৪৭৯২")',
      expectedParagraph: 8,
      match: findForParagraph(
        8,
        (i) =>
          Boolean(
            i.termId?.startsWith('numerical:quoted_digits:') ||
              i.termId?.startsWith('numerical:verbatim_literal:')
          )
      ),
    },
  ];

  console.log('\n=== SEEDED-ERROR ACCEPTANCE TABLE ===');
  console.log('| Seeded Error | Flagged | Paragraph Shown |');
  console.log('| --- | --- | --- |');
  for (const c of checks) {
    const flagged = Boolean(c.match);
    const pShown = c.match && c.match.paragraphIndex !== undefined ? c.match.paragraphIndex + 1 : 'N/A';
    console.log(`| ${c.label} | ${flagged ? 'Yes' : 'No'} | Paragraph ${pShown} |`);
    assert.ok(c.match, `Expected seeded error to be flagged: ${c.label}`);
    assert.equal(pShown, c.expectedParagraph, `Wrong paragraph shown for ${c.label}`);
  }
  console.log(`Merged score (capped from AI 94%): ${merged.overallScore}% | isComplete: ${merged.isComplete}`);

  // Score MUST be capped below healthy threshold while coverage flags exist
  assert.ok(merged.overallScore <= 55, `Expected capped score <= 55, got ${merged.overallScore}`);
  assert.equal(merged.isComplete, false);
  assert.ok(isCoverageHardIssue(checks[0].match!));
  assert.ok(isCoverageHardIssue(checks[1].match!));

  // Verify UI renders Hard Reliability Flags BEFORE the Fidelity Score card!
  const html = renderToStaticMarkup(
    React.createElement(VerificationAndEditorialPanel, {
      editorialNotes: [],
      editorialChanges: [],
      verificationReport: merged,
      isVerificationComplete: true,
      isRunningStage4: false,
      isRunningStage5: false,
      onRunStage4: () => {},
      onRunStage5: () => {},
      onApplySuggestedFix: () => {},
      onMarkIssueResolved: () => {},
    })
  );
  const hardFlagsIdx = html.indexOf('Hard Reliability Flags');
  const scoreCardIdx = html.indexOf('Fidelity Score');
  assert.ok(hardFlagsIdx !== -1, 'Expected Hard Reliability Flags section in UI');
  assert.ok(scoreCardIdx !== -1, 'Expected Fidelity Score card in UI');
  assert.ok(
    hardFlagsIdx < scoreCardIdx,
    'Hard Reliability Flags MUST render BEFORE the Fidelity Score card'
  );
});

test('Acceptance Test 2: Regression examples (ten to one, বেয়ারম্যান, মর্ষকামী খেয়াল, Dear dear, kinship, সাধু mixing, singular/plural)', () => {
  // 2A. "ten to one" flipped & distorted fraction vs natural strong odds vs glossary-locked phrasing
  const flipOdds = lintParagraphOddsDatesAndDigits({
    index: 0,
    englishText: 'Ten to one she will recover before morning.',
    banglaText: 'সম্ভাবনা দশে এক যে সকালের আগেই ও সেরে উঠবে।',
  });
  assert.equal(flipOdds.length, 1);
  assert.equal(flipOdds[0].kind, 'odds');

  const nineTenthsDistorted = lintParagraphOddsDatesAndDigits({
    index: 0,
    englishText: 'Ten to one she will recover before morning.',
    banglaText: 'দশের মধ্যে নয় ভাগ সম্ভাবনা যে ও সেরে উঠবে।',
  });
  assert.equal(nineTenthsDistorted.length, 1);

  const naturalStrongOdds = lintParagraphOddsDatesAndDigits({
    index: 0,
    englishText: 'Ten to one she will recover before morning.',
    banglaText: 'প্রায় নিশ্চিত যে সকালের আগেই ও সেরে উঠবে।',
  });
  assert.equal(naturalStrongOdds.length, 0);

  const part1Glossary: TerminologyMemoryItem[] = [
    {
      id: 'odds-10-1',
      englishTerm: 'ten to one',
      banglaTranslation: 'দশ আনা কেন, ষোলো আনাই সম্ভাবনা',
      acceptedAlternatives: ['খুব বেশি সম্ভাবনা'],
      category: 'expression',
      notes: 'Locked from Part 1',
      source: 'user',
      lockedByUser: true,
    },
  ];
  const part1Matched = lintParagraphOddsDatesAndDigits(
    {
      index: 0,
      englishText: 'Ten to one she will recover before morning.',
      banglaText: 'সকালের আগেই ও সেরে উঠবে—খুব বেশি সম্ভাবনা।',
    },
    part1Glossary
  );
  assert.equal(part1Matched.length, 0);

  // 2B. Behrman -> বেহরমান detected as drifted spelling of বেয়ারম্যান (even via CharacterMemory alone!)
  const drifted = detectDriftedBanglaNameVariant(
    'বুড়ো বেহরমান চুপ করে তাকিয়ে রইলেন।',
    'বেয়ারম্যান'
  );
  assert.equal(drifted, 'বেহরমান');

  const charOnlyGlossary = buildEffectiveGlossaryWithCharacters([], [STUDIO_CHARACTERS[2]]);
  const behrmanEntry = charOnlyGlossary.find((g) => g.englishTerm === 'Behrman');
  assert.ok(behrmanEntry);
  assert.equal(behrmanEntry!.banglaTranslation, 'বেয়ারম্যান');
  assert.equal(behrmanEntry!.lockedByUser, true);

  // 2C. মর্ষকামী খেয়াল vs অসুস্থ খেয়াল
  const morshokamiFlag = lintParagraphAddedDetailsAndTone({
    index: 0,
    englishText: 'She had a morbid fancy that she would die with the last leaf.',
    banglaText: 'তার মনে এক মর্ষকামী খেয়াল চেপে বসেছিল যে শেষ পাতাটির সঙ্গেই সে মারা যাবে।',
  });
  assert.ok(morshokamiFlag.some((i) => i.termId === 'tone:heavy_word:মর্ষকামী'));

  const osusthoClean = lintParagraphAddedDetailsAndTone({
    index: 0,
    englishText: 'She had a morbid fancy that she would die with the last leaf.',
    banglaText: 'তার মনে এক অসুস্থ খেয়াল চেপে বসেছিল যে শেষ পাতাটির সঙ্গেই সে মারা যাবে।',
  });
  assert.equal(osusthoClean.length, 0);

  // 2D. "Dear, dear!" literal vs warm "আহা রে, সোনা!"
  const stiffDear = lintParagraphAddedDetailsAndTone({
    index: 0,
    englishText: '"Dear, dear!" said Sue, leaning her tired face against the pillow.',
    banglaText: '"প্রিয়, প্রিয়!" ক্লান্ত মুখটা বালিশে রেখে সু বলল।',
  });
  assert.ok(stiffDear.some((i) => i.termId === 'tone:flattened_dear_dear'));

  const warmDear = lintParagraphAddedDetailsAndTone({
    index: 0,
    englishText: '"Dear, dear!" said Sue, leaning her tired face against the pillow.',
    banglaText: '"আহা রে, সোনা!" ক্লান্ত মুখটা বালিশে রেখে সু বলল।',
  });
  assert.equal(warmDear.length, 0);

  // 2E. সাধু-চলিত mixing flagged unless allowSadhuBhasha is true
  const sadhuMix = lintParagraphAddedDetailsAndTone({
    index: 0,
    englishText: 'He looked outside and spoke quietly.',
    banglaText: 'সে বাইরে চাহিয়া দেখিল এবং নীরবে বলিল।',
  });
  assert.ok(sadhuMix.some((i) => i.termId === 'tone:sadhu_mixing'));
  const sadhuAllowed = lintParagraphAddedDetailsAndTone(
    {
      index: 0,
      englishText: 'He looked outside and spoke quietly.',
      banglaText: 'সে বাইরে চাহিয়া দেখিল এবং নীরবে বলিল।',
    },
    { allowSadhuBhasha: true }
  );
  assert.equal(sadhuAllowed.length, 0);

  // 2F. Singular/plural pronoun shift (তুমি -> তোমরা for single addressee)
  const pluralShift = lintChapterRegisterAndKinship(
    [
      {
        index: 0,
        englishText: '"You should rest now," Sue said softly.',
        banglaText: '"তোমাদের এখন বিশ্রাম নেওয়া উচিত," সু নরম গলায় বলল।',
      },
    ],
    {
      characters: STUDIO_CHARACTERS,
      directedAddressRules: STUDIO_RULES,
    }
  );
  assert.ok(pluralShift.some((i) => i.termId?.startsWith('register:plural_violation:')));

  // 2G. Kinship: unlocked ambiguity, flattened cousin -> bare ভাই, and cross-paragraph uncle drift
  const kinshipFlattened = lintChapterRegisterAndKinship([
    {
      index: 0,
      englishText: 'My cousin arrived from Khulna before dusk.',
      banglaText: 'সন্ধ্যার আগে আমার ভাই খুলনা থেকে এসেছে।',
    },
  ]);
  assert.ok(kinshipFlattened.some((i) => i.termId === 'kinship:flattened:cousin'));

  const kinshipAmbigAndDrift = lintChapterRegisterAndKinship([
    {
      index: 0,
      englishText: 'My uncle waited on the veranda.',
      banglaText: 'আমার চাচা বারান্দায় অপেক্ষা করছিলেন।',
    },
    {
      index: 1,
      englishText: 'Then my uncle opened the tin trunk.',
      banglaText: 'তারপর আমার মামা টিনের ট্রাঙ্কটা খুললেন।',
    },
  ]);
  assert.ok(kinshipAmbigAndDrift.some((i) => i.termId === 'kinship:ambiguous:uncle'));
  assert.ok(kinshipAmbigAndDrift.some((i) => i.termId === 'kinship:drift:uncle'));

  // 2H. Dates & measurements check
  const dateMissing = lintParagraphOddsDatesAndDigits({
    index: 0,
    englishText: 'The storm struck on November 12, 1907, tearing off 14 feet of tin.',
    banglaText: 'ঝড়টা টিনের চাল উড়িয়ে নিয়ে গিয়েছিল।',
  });
  assert.ok(dateMissing.some((f) => f.kind === 'date'));
  assert.ok(dateMissing.some((f) => f.kind === 'measurement'));
});

test('Repair fixes duplicated paragraph instead of retaining it, and prompt carries full re-translation override', async () => {
  let seenPrompt = '';
  const result = await refineSingleParagraph({
    englishParagraph: 'Outside in the cold rain, the doctor packed his leather bag and stepped carefully onto the creaking landing.',
    currentBanglaParagraph: 'গলির কাছে তিন তলা পুরোনো ইটের বাড়ির ওপরতলায় ছিল ওদের স্টুডিওটা।',
    previousEnglishParagraph: 'The studio sat at the top of a three-story brick house near the alley.',
    previousBanglaParagraph: 'গলির কাছে তিন তলা পুরোনো ইটের বাড়ির ওপরতলায় ছিল ওদের স্টুডিওটা।',
    action: 'issue_guided_repair',
    repairIssue: {
      id: 'cov-dup-p1-of-p0',
      type: 'missing_content',
      severity: 'high',
      paragraphIndex: 1,
      description: 'Paragraph 2 duplicates Paragraph 1.',
    },
    styleProfile: null,
    characters: STUDIO_CHARACTERS,
    terminology: STUDIO_GLOSSARY,
    styleControls: DEFAULT_STYLE_CONTROLS,
    refineExecutor: async ({ prompt }) => {
      seenPrompt = prompt;
      return {
        refinedBangla: 'বাইরে ঠান্ডা বৃষ্টির মধ্যে ডাক্তার তাঁর চামড়ার ব্যাগটা গুছিয়ে সাবধানে ক্যাঁচক্যাঁচ করা সিঁড়ির চাতালে পা রাখলেন।',
        rationale: 'Re-translated duplicated paragraph from scratch.',
        retainedExisting: false,
      };
    },
  });

  assert.ok(
    seenPrompt.includes('CRITICAL FULL RE-TRANSLATION OVERRIDE'),
    'Expected full re-translation override in repair prompt'
  );
  assert.equal(result.retainedExisting, false);
  assert.ok(result.refinedBangla.includes('ডাক্তার'));
});

test('Item 6: Constrained naturalness pass accepts clean rewrite and retains faithful draft when rewrite breaks fidelity', async () => {
  const englishParagraphs = [
    'She had a morbid fancy that she would fade away when the final leaf fell.',
    'Old Behrman stared at the solitary leaf on the brick wall across the alley.',
  ];
  const draftBangla = [
    'তার মনে এক অসুস্থ খেয়াল চেপে বসেছিল যে শেষ পাতাটা ঝরলে সেও চলে যাবে।',
    'গলির ওপারের ইটের দেওয়ালে ঝুলে থাকা একমাত্র পাতাটির দিকে বুড়ো বেয়ারম্যান তাকিয়ে রইলেন।',
  ];

  const stage4Result = await runLiteraryEditingPass({
    englishParagraphs,
    banglaParagraphs: draftBangla,
    styleProfile: null,
    characters: STUDIO_CHARACTERS,
    terminology: STUDIO_GLOSSARY,
    styleControls: DEFAULT_STYLE_CONTROLS,
    stage4Executor: async () => ({
      editedParagraphs: [
        // Paragraph 0: Cleaner, natural চলিত Bangla rewrite (faithful) -> MUST BE ACCEPTED
        'তার মাথায় তখন একটাই অসুস্থ খেয়াল—শেষ পাতাটা খসে পড়লেই সে আর বাঁচবে না।',
        // Paragraph 1: Adds early "সবুজ" AND drifts "বেয়ারম্যান" -> "বেহরমান" -> MUST REVERT TO DRAFT!
        'গলির ওপারের ইটের দেওয়ালে ঝুলে থাকা একমাত্র সবুজ পাতাটির দিকে বুড়ো বেহরমান তাকিয়ে রইলেন।',
      ],
      editorialNotes: ['Polished rhythm in paragraph 1.'],
      editorialChanges: [],
    }),
  });

  assert.equal(
    stage4Result.editedParagraphs[0],
    'তার মাথায় তখন একটাই অসুস্থ খেয়াল—শেষ পাতাটা খসে পড়লেই সে আর বাঁচবে না।'
  );
  assert.equal(stage4Result.editedParagraphs[1], draftBangla[1]);
  assert.equal(stage4Result.naturalnessConflicts.length, 1);
  assert.equal(stage4Result.naturalnessConflicts[0].paragraphIndex, 1);
  assert.equal(stage4Result.naturalnessConflicts[0].resolution, 'fidelity_draft_retained');
  assert.ok(
    stage4Result.editorialNotes.some((n) => n.includes('Naturalness–Fidelity Conflict'))
  );
});

test('Stage 3 cross-paragraph duplication guard retries when chunk duplicates previous paragraph', async () => {
  let attempts = 0;
  const res = await translateChunkFaithfully({
    paragraphs: [
      'Sue stirred the hot broth carefully beside the narrow studio window.',
      'Old Behrman climbed the wooden stairs carrying his lantern and wet coat.',
    ],
    previousContextParagraphs: [],
    styleProfile: null,
    storyContext: null,
    characters: STUDIO_CHARACTERS,
    terminology: STUDIO_GLOSSARY,
    styleControls: DEFAULT_STYLE_CONTROLS,
    maxRetries: 2,
    retryDelayMs: 0,
    chunkExecutor: async () => {
      attempts++;
      if (attempts === 1) {
        return {
          translatedParagraphs: [
            'সু স্টুডিওর সরু জানালার পাশে দাঁড়িয়ে গরম ঝোলটা সাবধানে নাড়ছিল।',
            'সু স্টুডিওর সরু জানালার পাশে দাঁড়িয়ে গরম ঝোলটা সাবধানে নাড়ছিল।',
          ],
        };
      }
      return {
        translatedParagraphs: [
          'সু স্টুডিওর সরু জানালার পাশে দাঁড়িয়ে গরম ঝোলটা সাবধানে নাড়ছিল।',
          'বুড়ো বেয়ারম্যান লণ্ঠন আর ভেজা কোট হাতে কাঠের সিঁড়ি বেয়ে উঠে এলেন।',
        ],
      };
    },
  });

  assert.equal(attempts, 2);
  assert.ok(res[1].includes('বেয়ারম্যান'));
});

test('Coverage check does not false-positive on legitimate Bangla 2-into-1 sentence merge preserving all content mass', () => {
  const cov = lintChapterCoverage([
    {
      index: 0,
      englishText: 'He stopped by the door. He waited for the rain to ease before stepping out.',
      banglaText: 'সে দরজার পাশে থেমে বৃষ্টিটা একটু কমার অপেক্ষা করল, তারপর বাইরে পা রাখল।',
    },
  ]);
  assert.equal(cov.hardFlagCount, 0);
});

test('Fix 1 regressions: 2-into-1 merge (0.65–0.79), split-quote merge with preserved mass, and number-word anchors ("20 years" -> "বিশ বছর")', () => {
  // 1A. Faithful 2-into-1 Bangla merge with wordRatio ~ 0.69 (11 bn / 16 en) -> must PASS
  const merge069 = lintChapterCoverage([
    {
      index: 0,
      englishText: 'He walked down the narrow alley in silence. He stopped underneath the old street lamp.',
      banglaText: 'সে চুপচাপ সরু গলি দিয়ে হেঁটে পুরোনো রাস্তার বাতির নিচে থামল।',
    },
  ]);
  assert.equal(merge069.hardFlagCount, 0, 'Faithful 2-into-1 merge (~0.69 ratio) must not false-positive');

  // 1B. Split-quote merge with preserved quote mass -> must PASS
  const splitQuote = lintChapterCoverage([
    {
      index: 0,
      englishText: '"Come here," she said softly. "Look at this leaf."',
      banglaText: 'সে নরম গলায় বলল, "এদিকে এসো, এই পাতাটা দেখো।"',
    },
  ]);
  assert.equal(splitQuote.hardFlagCount, 0, 'Merged quote preserving dialogue mass must not false-positive');

  // 1C. Genuine omitted dialogue (quote mass completely gone) -> must STILL FLAG
  const droppedQuote = lintChapterCoverage([
    {
      index: 0,
      englishText: 'Sue paused by the bed. "Why do you keep counting those leaves?" she asked softly.',
      banglaText: 'সু খাটের পাশে থামল।',
    },
  ]);
  assert.equal(droppedQuote.hasDroppedSentenceOrDialogue, true);

  // 1D. Number-word anchor ("20 years" -> "বিশ বছর", "37 clocks" -> "সাঁইত্রিশটা ঘড়ি") -> must PASS
  const numWordAnchor = lintChapterCoverage([
    {
      index: 0,
      englishText: 'She waited 20 years beside the river. Then she stepped into the quiet room.',
      banglaText: 'নদীর ধারে বিশ বছর অপেক্ষা করে সে নীরব ঘরে পা রাখল।',
    },
    {
      index: 1,
      englishText: 'The clockmaker repaired 37 clocks before dusk. He shut the lamp quietly.',
      banglaText: 'সন্ধ্যার আগেই ঘড়িওয়ালা সাঁইত্রিশটা ঘড়ি সারিয়ে চুপচাপ বাতি নিভিয়ে দিল।',
    },
  ]);
  assert.equal(numWordAnchor.hardFlagCount, 0, 'Number-word anchors (বিশ বছর, সাঁইত্রিশটা) must satisfy coverage check');
});

test('Fix 2 regressions: Register lock deduplication with non-null storyContext + Stage 3 directedAddressRules with null storyContext', async () => {
  // 2A. Non-null storyContext mirroring the same Sue -> Johnsy rule must NOT skip register checking
  const unlockedStage1Rule: DirectedAddressRule = {
    speaker: 'Sue',
    addressee: 'Johnsy',
    defaultRegister: 'আপনি',
    imperativeVerbTier: 'apni',
    grammaticalNumber: 'singular',
    lockedByUser: false,
    authorityLevel: 'B',
  };
  const userLockedRule: DirectedAddressRule = {
    speaker: 'Sue',
    addressee: 'Johnsy',
    defaultRegister: 'তুমি',
    imperativeVerbTier: 'tumi',
    grammaticalNumber: 'singular',
    lockedByUser: true,
    authorityLevel: 'A',
  };

  const deduped = mergeAndDeduplicateDirectedAddressRules(
    [unlockedStage1Rule],
    [userLockedRule]
  );
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].defaultRegister, 'তুমি');

  const mirroredContext = {
    summary: 'Studio scene.',
    narrativeTimeline: 'November evening.',
    importantEvents: [],
    emotionalContext: 'Tender',
    literaryTone: 'Warm literary',
    locations: [],
    directedAddressRules: [unlockedStage1Rule],
  };

  const regIssues = lintChapterRegisterAndKinship(
    [
      {
        index: 0,
        englishText: '"Why are you staring at the wall?" Sue asked.',
        banglaText: '"আপনি দেওয়ালের দিকে তাকিয়ে আছেন কেন?" সু জিজ্ঞেস করল।',
      },
    ],
    {
      characters: STUDIO_CHARACTERS,
      storyContext: mirroredContext,
      directedAddressRules: [userLockedRule],
    }
  );
  assert.ok(
    regIssues.some((i) => i.termId?.startsWith('register:rule_shift:')),
    'Locked user rule must win over unlocked mirrored storyContext rule and catch আপনি shift'
  );

  // 2B. Stage 3 forwards directedAddressRules even when storyContext is null
  let stage3Prompt = '';
  await translateChunkFaithfully({
    paragraphs: ['"Why are you looking outside?" Sue asked Johnsy.'],
    previousContextParagraphs: [],
    styleProfile: null,
    storyContext: null,
    characters: STUDIO_CHARACTERS,
    terminology: STUDIO_GLOSSARY,
    directedAddressRules: [userLockedRule],
    styleControls: DEFAULT_STYLE_CONTROLS,
    chunkExecutor: async ({ prompt }) => {
      stage3Prompt = prompt;
      return {
        translatedParagraphs: [
          '"তুমি বাইরে তাকিয়ে আছ কেন?" সু জনসিকে জিজ্ঞেস করল।',
        ],
      };
    },
  });
  assert.ok(
    stage3Prompt.includes('Sue -> Johnsy: তুমি'),
    'Stage 3 prompt must include locked directedAddressRules even when storyContext is null'
  );

  // 2C. Stage 4 deduplicates conflicting unlocked storyContext rule vs locked project rule
  const stage4Res = await runLiteraryEditingPass({
    englishParagraphs: ['"You need to rest," Sue told Johnsy.'],
    banglaParagraphs: ['"তোমার বিশ্রাম নেওয়া দরকার," সু জনসিকে বলল।'],
    styleProfile: null,
    storyContext: mirroredContext,
    characters: STUDIO_CHARACTERS,
    terminology: STUDIO_GLOSSARY,
    directedAddressRules: [userLockedRule],
    styleControls: DEFAULT_STYLE_CONTROLS,
    stage4Executor: async () => ({
      editedParagraphs: ['"আপনার বিশ্রাম নেওয়া দরকার," সু জনসিকে বলল।'],
      editorialNotes: [],
      editorialChanges: [],
    }),
  });
  assert.equal(
    stage4Res.editedParagraphs[0],
    '"তোমার বিশ্রাম নেওয়া দরকার," সু জনসিকে বলল।',
    'Stage 4 must keep locked তুমি rule and reject drift to আপনি'
  );
});

test('Fix 3 regressions: Contraction apostrophes do not trigger false quoted_digits; glossary-locked odds pass numerical lint', () => {
  // 3A. Contractions don't / it's must NOT match quotedSpanRe
  const contractions = lintParagraphOddsDatesAndDigits({
    index: 0,
    englishText: "I don't think 20 years is enough, it's been far too long since Behrman's last sketch.",
    banglaText: 'আমার মনে হয় না বিশ বছর যথেষ্ট, বেয়ারম্যানের শেষ স্কেচটার পর অনেক দিন কেটে গেছে।',
  });
  assert.equal(contractions.length, 0, 'Contraction apostrophes must never trigger false quoted_digits findings');

  // 3B. Locked glossary odds phrase passed into lintChapterNumericalConsistency must NOT be flagged
  const lockedOddsGlossary: TerminologyMemoryItem[] = [
    {
      id: 'odds-locked-part1',
      englishTerm: 'ten to one',
      banglaTranslation: 'দশের মধ্যে নয় ভাগ সম্ভাবনা',
      acceptedAlternatives: [],
      category: 'expression',
      notes: 'Explicitly locked phrasing from Part 1',
      source: 'user',
      lockedByUser: true,
    },
  ];
  const numLintWithGlossary = lintChapterNumericalConsistency(
    [
      {
        index: 0,
        englishText: 'Ten to one she recovers before sunrise.',
        banglaText: 'সূর্য ওঠার আগেই সে সেরে উঠবে—দশের মধ্যে নয় ভাগ সম্ভাবনা।',
      },
    ],
    { glossary: lockedOddsGlossary }
  );
  assert.equal(
    numLintWithGlossary.confirmedMismatches.length,
    0,
    'Glossary-locked odds phrasing must not be flagged by numerical lint'
  );
});

test('Fix 4 regressions: Single-paragraph more_natural / improve_literary runs full fidelity gate (coverage, added detail, tone)', async () => {
  const english =
    'She had a morbid fancy that she would fade when the last leaf fell. Behrman looked at the leaf without a word.';
  const faithfulDraft =
    'তার মনে এক অসুস্থ খেয়াল চেপে বসেছিল যে শেষ পাতাটা ঝরলে সেও চলে যাবে। বেয়ারম্যান কোনো কথা না বলে পাতাটার দিকে তাকিয়ে রইলেন।';

  // Dropped sentence under more_natural -> retainedExisting: true
  const dropRes = await refineSingleParagraph({
    englishParagraph: english,
    currentBanglaParagraph: faithfulDraft,
    action: 'more_natural',
    styleProfile: null,
    characters: STUDIO_CHARACTERS,
    terminology: STUDIO_GLOSSARY,
    directedAddressRules: STUDIO_RULES,
    styleControls: DEFAULT_STYLE_CONTROLS,
    refineExecutor: async () => ({
      refinedBangla: 'তার মাথায় তখন এক অসুস্থ খেয়াল।',
      rationale: 'Shortened for rhythm.',
      retainedExisting: false,
    }),
  });
  assert.equal(dropRes.retainedExisting, true);
  assert.equal(dropRes.refinedBangla, faithfulDraft);

  // Added early "সবুজ" + heavy "মর্ষকামী" under improve_literary -> retainedExisting: true
  const toneRes = await refineSingleParagraph({
    englishParagraph: english,
    currentBanglaParagraph: faithfulDraft,
    action: 'improve_literary',
    styleProfile: null,
    characters: STUDIO_CHARACTERS,
    terminology: STUDIO_GLOSSARY,
    directedAddressRules: STUDIO_RULES,
    styleControls: DEFAULT_STYLE_CONTROLS,
    refineExecutor: async () => ({
      refinedBangla:
        'তার মনে এক মর্ষকামী খেয়াল চেপে বসেছিল যে শেষ সবুজ পাতাটা ঝরলে সেও চলে যাবে। বেয়ারম্যান কোনো কথা না বলে পাতাটার দিকে তাকিয়ে রইলেন।',
      rationale: 'Tried more literary diction.',
      retainedExisting: false,
    }),
  });
  assert.equal(toneRes.retainedExisting, true);
  assert.equal(toneRes.refinedBangla, faithfulDraft);
});

test('Fix 5 regressions: Character lock overrides unlocked Stage 1 entry; Stage 5 reconciliation does not double-deduct deterministic penalties', async () => {
  // 5A. Unlocked Stage 1 glossary entry Behrman -> বেহরমান overridden by Character Memory বেয়ারম্যান
  const unlockedStage1Glossary: TerminologyMemoryItem[] = [
    {
      id: 'stage1-behrman',
      englishTerm: 'Behrman',
      banglaTranslation: 'বেহরমান',
      acceptedAlternatives: [],
      avoidTranslations: [],
      category: 'name',
      notes: 'Stage 1 AI guess',
      source: 'stage1_ai',
      lockedByUser: false,
    },
  ];
  const effective = buildEffectiveGlossaryWithCharacters(unlockedStage1Glossary, [
    STUDIO_CHARACTERS[2],
  ]);
  const behrman = effective.find((t) => t.englishTerm === 'Behrman');
  assert.ok(behrman);
  assert.equal(behrman!.banglaTranslation, 'বেয়ারম্যান');
  assert.equal(behrman!.lockedByUser, true);
  assert.ok(behrman!.avoidTranslations?.includes('বেহরমান'));

  // 5B. Score double-deduction cleanup: 1 deterministic odds mismatch (penalty 8) -> exact 92 (not 84!)
  const oddsPairs: ParagraphPair[] = [
    {
      index: 0,
      englishText: 'Ten to one she pulls through by morning.',
      banglaText: 'সকালের মধ্যে তার সুস্থ হওয়ার সম্ভাবনা দশে এক।',
    },
  ];
  const rawReport = await verifyTranslationAccuracy({
    englishParagraphs: oddsPairs.map((p) => p.englishText),
    banglaParagraphs: oddsPairs.map((p) => p.banglaText),
    characters: [],
    terminology: [],
    stage5Executor: async () => ({
      overallScore: 100,
      fidelitySummary: 'Clean.',
      isComplete: true,
      issues: [],
    }),
  });
  assert.equal(rawReport.overallScore, 92);

  const reconciledOdds = reconcileStage5ResultWithLatestState({
    snapshotParagraphs: oddsPairs,
    latestParagraphs: oddsPairs,
    aiReport: rawReport,
    latestGlossary: [],
  });
  assert.equal(reconciledOdds.verificationReport.overallScore, 92);
  assert.equal(
    reconciledOdds.verificationReport.issues.filter(
      (i) => i.termId === 'numerical:odds:10_to_1'
    ).length,
    1
  );

  // 5C. Score double-deduction cleanup: 1 coverage dropped-sentence flag -> capped at 65 (not 57!)
  const covPairs: ParagraphPair[] = [
    {
      index: 0,
      englishText:
        'The studio sat at the top of a squatty, three-story brick house near the alley. A new building rose across the yard, blocking the old street-car view that Sue used to tease Johnsy about every morning. She smoothed the quilt without making a sound.',
      banglaText:
        'গলির কাছে তিন তলা পুরোনো ইটের বাড়ির ওপরতলায় ছিল ওদের স্টুডিওটা। সে নিঃশব্দে কম্বলটা ঠিক করে দিল।',
    },
  ];
  const rawCovReport = await verifyTranslationAccuracy({
    englishParagraphs: covPairs.map((p) => p.englishText),
    banglaParagraphs: covPairs.map((p) => p.banglaText),
    characters: [],
    terminology: [],
    stage5Executor: async () => ({
      overallScore: 100,
      fidelitySummary: 'Clean.',
      isComplete: true,
      issues: [],
    }),
  });
  assert.equal(rawCovReport.overallScore, 65);

  const reconciledCov = reconcileStage5ResultWithLatestState({
    snapshotParagraphs: covPairs,
    latestParagraphs: covPairs,
    aiReport: rawCovReport,
    latestGlossary: [],
  });
  assert.equal(reconciledCov.verificationReport.overallScore, 65);
  assert.equal(
    reconciledCov.verificationReport.issues.filter(
      (i) => i.termId === 'coverage:dropped_sentence'
    ).length,
    1
  );
});
