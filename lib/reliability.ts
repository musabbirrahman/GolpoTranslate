import type {
  BanglaSecondPersonRegister,
  CharacterMemoryItem,
  DirectedAddressRule,
  NaturalnessFidelityConflict,
  ParagraphPair,
  StoryContextProfile,
  StyleProfile,
  TerminologyMemoryItem,
  VerificationIssue,
} from './types';

// ============================================================================
// Shared Pure Normalization & Tokenization Helpers (zero circular imports)
// ============================================================================

const BANGLA_CHAR_RE = /[\u0980-\u09FF]/;
const BANGLA_DIGIT_MAP: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function normBn(text: string): string {
  if (!text) return '';
  return text
    .normalize('NFC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normEn(text: string): string {
  if (!text) return '';
  return text
    .normalize('NFC')
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function banglaDigitsToAscii(text: string): string {
  return text.replace(/[০-৯]/g, (ch) => BANGLA_DIGIT_MAP[ch] ?? ch);
}

function countWordsSimple(text: string): number {
  const trimmed = (text ?? '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function makeExcerpt(text: string, maxLen = 180): string {
  const clean = (text ?? '').trim().replace(/\s+/g, ' ');
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getSurfaceEnTerm(englishTerm: string): string {
  const normalized = normEn(englishTerm);
  const m = /^(.+?)\s*\(([^()]+)\)$/.exec(normalized);
  if (m && m[1].trim().length > 0 && /[A-Za-z0-9]/.test(m[1])) {
    return m[1].trim();
  }
  return normalized;
}

// ============================================================================
// Item 1 — Locked Glossary + Character Name Enforcement & Spelling Drift Detection
// ============================================================================

/**
 * Merges project terminology with locked entries derived from `CharacterMemoryItem[]`.
 * Any character with non-empty `englishName` and `banglaName` not already covered by a
 * glossary entry becomes a locked `name` rule enforced across chunks and verification.
 */
export function buildEffectiveGlossaryWithCharacters(
  terminology: ReadonlyArray<TerminologyMemoryItem>,
  characters: ReadonlyArray<CharacterMemoryItem>
): TerminologyMemoryItem[] {
  const result: TerminologyMemoryItem[] = terminology.map((t) => ({
    ...t,
    acceptedAlternatives: t.acceptedAlternatives
      ? [...t.acceptedAlternatives]
      : [],
    avoidTranslations: t.avoidTranslations ? [...t.avoidTranslations] : [],
  }));

  const coveredIndexByLower = new Map<string, number>();
  for (let i = 0; i < result.length; i++) {
    const item = result[i];
    const surface = getSurfaceEnTerm(item.englishTerm).toLowerCase();
    if (surface && !coveredIndexByLower.has(surface)) {
      coveredIndexByLower.set(surface, i);
    }
    for (const alias of (item as TerminologyMemoryItem & { aliases?: string[] }).aliases ?? []) {
      const aliasLower = alias.trim().toLowerCase();
      if (aliasLower && !coveredIndexByLower.has(aliasLower)) {
        coveredIndexByLower.set(aliasLower, i);
      }
    }
  }

  for (const char of characters ?? []) {
    const engName = normEn(char.englishName ?? '');
    const bnName = normBn(char.banglaName ?? '');
    if (!engName || !bnName) continue;

    const engLower = engName.toLowerCase();
    const existingIdx = coveredIndexByLower.get(engLower);
    if (existingIdx === undefined) {
      coveredIndexByLower.set(engLower, result.length);
      result.push({
        id: `char-lock-${char.id || engLower.replace(/[^a-z0-9]+/g, '-')}`,
        englishTerm: engName,
        banglaTranslation: bnName,
        acceptedAlternatives: [],
        avoidTranslations: [],
        category: 'name',
        notes: 'Locked from Character Memory',
        source: 'user',
        lockedByUser: true,
        allowInflections: true,
      });
    } else {
      const existing = result[existingIdx];
      // Explicit user-locked glossary entry stays as-is;
      // Unlocked Stage 1 / AI entry is upgraded to the locked Character Memory spelling.
      if (!existing.lockedByUser) {
        const oldBn = normBn(existing.banglaTranslation ?? '');
        const nextAvoid = Array.from(
          new Set([
            ...(existing.avoidTranslations ?? []),
            ...(oldBn && oldBn !== bnName ? [oldBn] : []),
          ])
        ).filter((v) => normBn(v) !== bnName);
        result[existingIdx] = {
          ...existing,
          banglaTranslation: bnName,
          acceptedAlternatives: (existing.acceptedAlternatives ?? []).filter(
            (v) => normBn(v) !== oldBn && normBn(v) !== bnName
          ),
          avoidTranslations: nextAvoid,
          category: 'name',
          source: 'user',
          lockedByUser: true,
          allowInflections: true,
          notes: existing.notes
            ? `${existing.notes} (Locked from Character Memory)`
            : 'Locked from Character Memory',
        };
      }
    }
  }

  return result;
}

const AUTHORITY_RANK: Record<string, number> = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1,
};

/**
 * Deduplicates `DirectedAddressRule[]` by normalized `(speaker, addressee)` pair.
 * Precedence:
 * 1. `lockedByUser === true` beats non-locked.
 * 2. Higher `authorityLevel` (`A` > `B` > `C` > `D` > `E`).
 * 3. Later list / later rule wins ties (so explicit project rules override mirrored context/normalized rules).
 */
export function mergeAndDeduplicateDirectedAddressRules(
  ...ruleLists: Array<ReadonlyArray<DirectedAddressRule> | null | undefined>
): DirectedAddressRule[] {
  const byKey = new Map<string, DirectedAddressRule>();

  for (const list of ruleLists) {
    if (!Array.isArray(list)) continue;
    for (const rawRule of list) {
      if (!rawRule?.speaker?.trim() || !rawRule?.addressee?.trim()) continue;
      const key = `${rawRule.speaker.trim().toLowerCase()}->${rawRule.addressee.trim().toLowerCase()}`;
      const existing = byKey.get(key);
      if (!existing) {
        byKey.set(key, rawRule);
        continue;
      }

      const rawLocked = Boolean(rawRule.lockedByUser);
      const exLocked = Boolean(existing.lockedByUser);
      if (rawLocked !== exLocked) {
        if (rawLocked) byKey.set(key, rawRule);
        continue;
      }

      const rawAuth = AUTHORITY_RANK[rawRule.authorityLevel ?? 'A'] ?? 0;
      const exAuth = AUTHORITY_RANK[existing.authorityLevel ?? 'A'] ?? 0;
      if (rawAuth > exAuth || rawAuth === exAuth) {
        byKey.set(key, rawRule);
      }
    }
  }

  return Array.from(byKey.values());
}

/**
 * Computes normalized Levenshtein similarity in `[0, 1]` between two strings.
 */
function levenshteinSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  const m = a.length;
  const n = b.length;
  if (m === 0 || n === 0) return 0;

  const dp: number[] = new Array(n + 1);
  for (let j = 0; j <= n; j++) dp[j] = j;

  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }

  const dist = dp[n];
  return 1 - dist / Math.max(m, n);
}

/**
 * Strips common Bangla vowel signs / diacritics to compare consonant skeletons
 * (helps catch transliteration drift like `বেয়ারম্যান` vs `বেহরমান` sharing ব-র-ম-ন).
 */
function banglaConsonantSkeleton(word: string): string {
  return normBn(word)
    .replace(/[\u09BE-\u09CC\u09D7\u09CD\u0981-\u0983\u09BC]/g, '')
    .replace(/য়/g, 'য়');
}

const BANGLA_COMMON_STOP_TOKENS = new Set<string>([
  'এবং',
  'কিন্তু',
  'অথবা',
  'তাহলে',
  'তারপর',
  'কারণ',
  'যখন',
  'তখন',
  'যদি',
  'তবু',
  'তবে',
  'আবার',
  'একটা',
  'একটি',
  'একজন',
  'কোনো',
  'সেটা',
  'এইটা',
  'তাকে',
  'তাঁকে',
  'তাঁর',
  'তার',
  'তোমার',
  'তোমাকে',
  'আপনার',
  'আপনাকে',
  'আমার',
  'আমাকে',
  'আমাদের',
  'ছিল',
  'ছিলেন',
  'বলেছিলেন',
  'বলল',
  'বললেন',
  'করেছিল',
  'করেছিলেন',
  'হয়েছিল',
  'হয়েছে',
  'থেকে',
  'সঙ্গে',
  'ভেতরে',
  'বাইরে',
  'দিয়ে',
  'নিয়ে',
  'করে',
  'হয়ে',
  'গিয়ে',
  'দেখে',
  'শুনে',
]);

/**
 * Detects a likely drifted Bangla spelling of a locked proper name / place / title
 * (e.g., expected `"বেয়ারম্যান"`, found `"বেহরমান"` in text).
 */
export function detectDriftedBanglaNameVariant(
  banglaText: string,
  expectedBangla: string
): string | undefined {
  const normExpected = normBn(expectedBangla);
  const normText = normBn(banglaText);
  if (!normExpected || !normText || !BANGLA_CHAR_RE.test(normExpected)) {
    return undefined;
  }

  // Only search single-token or short-compound proper names
  const expectedParts = normExpected.split(/\s+/).filter(Boolean);
  const targetWord =
    expectedParts.length === 1
      ? expectedParts[0]
      : expectedParts[expectedParts.length - 1];
  if (targetWord.length < 3) return undefined;

  const targetSkel = banglaConsonantSkeleton(targetWord);
  const targetFirstChar = targetWord[0];
  const tokens = normText.match(/[\u0980-\u09FF]{3,}/gu) ?? [];

  let bestToken: string | undefined;
  let bestScore = 0;

  for (const rawTok of tokens) {
    const tok = normBn(rawTok);
    if (tok === targetWord || tok === normExpected) continue;
    if (BANGLA_COMMON_STOP_TOKENS.has(tok)) continue;
    // Strip common genitive/objective suffix for comparison
    const stripped = tok.replace(/(?:ের|কে|তে|য়ে|র|ে)$/, '');
    const compareTok = stripped.length >= 3 ? stripped : tok;

    if (compareTok[0] !== targetFirstChar) continue;
    const lenRatio =
      Math.min(compareTok.length, targetWord.length) /
      Math.max(compareTok.length, targetWord.length);
    if (lenRatio < 0.5) continue;

    const charSim = levenshteinSimilarity(compareTok, targetWord);
    const skelSim =
      targetSkel.length >= 2
        ? levenshteinSimilarity(banglaConsonantSkeleton(compareTok), targetSkel)
        : 0;
    const combined = Math.max(charSim, skelSim * 0.92, (charSim + skelSim) / 2);

    if (combined >= 0.52 && combined > bestScore) {
      bestScore = combined;
      bestToken = compareTok;
    }
  }

  return bestToken;
}

// ============================================================================
// Item 2 — Coverage Check (Nothing Dropped, Nothing Duplicated)
// ============================================================================

export function computeBanglaTextSimilarity(a: string, b: string): number {
  const cleanA = normBn(a).replace(/[^\u0980-\u09FF0-9A-Za-z\s]/gu, '').trim();
  const cleanB = normBn(b).replace(/[^\u0980-\u09FF0-9A-Za-z\s]/gu, '').trim();
  if (!cleanA || !cleanB) return 0;
  if (cleanA === cleanB) return 1;

  const wordsA = new Set(cleanA.split(/\s+/).filter(Boolean));
  const wordsB = new Set(cleanB.split(/\s+/).filter(Boolean));
  let wordInter = 0;
  for (const w of wordsA) if (wordsB.has(w)) wordInter++;
  const wordUnion = new Set([...wordsA, ...wordsB]).size;
  const wordJaccard = wordUnion > 0 ? wordInter / wordUnion : 0;

  const trigrams = (s: string): Set<string> => {
    const compact = s.replace(/\s+/g, ' ');
    const set = new Set<string>();
    if (compact.length < 3) {
      set.add(compact);
      return set;
    }
    for (let i = 0; i <= compact.length - 3; i++) {
      set.add(compact.slice(i, i + 3));
    }
    return set;
  };
  const triA = trigrams(cleanA);
  const triB = trigrams(cleanB);
  let triInter = 0;
  for (const t of triA) if (triB.has(t)) triInter++;
  const triUnion = new Set([...triA, ...triB]).size;
  const triJaccard = triUnion > 0 ? triInter / triUnion : 0;

  return Math.max(wordJaccard, triJaccard, (wordJaccard + triJaccard) / 2);
}

export function computeEnglishTextSimilarity(a: string, b: string): number {
  const cleanA = normEn(a)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const cleanB = normEn(b)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleanA || !cleanB) return 0;
  if (cleanA === cleanB) return 1;

  const wordsA = new Set(cleanA.split(' ').filter(Boolean));
  const wordsB = new Set(cleanB.split(' ').filter(Boolean));
  let inter = 0;
  for (const w of wordsA) if (wordsB.has(w)) inter++;
  const union = new Set([...wordsA, ...wordsB]).size;
  return union > 0 ? inter / union : 0;
}

export function splitEnglishSentencesReliable(text: string): string[] {
  const trimmed = (text ?? '').trim();
  if (!trimmed) return [];

  const placeholder = '\u0000';
  const protectedText = trimmed
    .replace(
      /\b(Mr|Mrs|Ms|Miss|Dr|Prof|Rev|St|No|Capt|Sgt|Col|Gen|Jr|Sr|vs|etc)\./g,
      `$1${placeholder}`
    )
    .replace(/\b([A-Z])\.(\s*[A-Z]\.)/g, `$1${placeholder}$2`)
    .replace(/\b([A-Z])\./g, `$1${placeholder}`);

  const rawParts: string[] = [];
  const regex = /[^.?!\n]+[.?!]+(?:["”'’)\]*]*)/g;
  let lastIdx = 0;
  let m: RegExpExecArray | null;

  while ((m = regex.exec(protectedText)) !== null) {
    const seg = protectedText
      .slice(lastIdx, regex.lastIndex)
      .replaceAll(placeholder, '.')
      .trim();
    if (seg) rawParts.push(seg);
    lastIdx = regex.lastIndex;
  }

  const tail = protectedText.slice(lastIdx).replaceAll(placeholder, '.').trim();
  if (tail) {
    if (rawParts.length > 0 && /^["”'’)\]*]+$/.test(tail)) {
      rawParts[rawParts.length - 1] = `${rawParts[rawParts.length - 1]}${tail}`;
    } else {
      rawParts.push(tail);
    }
  }

  return rawParts;
}

export function splitBanglaSentencesReliable(text: string): string[] {
  const trimmed = (text ?? '').trim();
  if (!trimmed) return [];

  const sentences: string[] = [];
  const regex = /[^।?!\n]+[।?!]+(?:["”'’)\]*]*)/gu;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(trimmed)) !== null) {
    const seg = trimmed.slice(lastIndex, regex.lastIndex).trim();
    if (seg) sentences.push(seg);
    lastIndex = regex.lastIndex;
  }

  const tail = trimmed.slice(lastIndex).trim();
  if (tail) {
    if (sentences.length > 0 && /^["”'’)\]*]+$/.test(tail)) {
      sentences[sentences.length - 1] = `${sentences[sentences.length - 1]}${tail}`;
    } else {
      sentences.push(tail);
    }
  }

  return sentences;
}

function extractSimpleQuotes(text: string): Array<{ start: number; end: number; text: string; inner: string }> {
  const spans: Array<{ start: number; end: number; text: string; inner: string }> = [];
  const re = /[“"]([^“”"]+)[”"]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const inner = m[1].trim();
    if (inner.length > 0) {
      spans.push({ start: m.index, end: m.index + m[0].length, text: m[0], inner });
    }
  }
  return spans;
}

export interface CoverageFinding {
  id: string;
  paragraphIndex: number;
  displayParagraphNumber: number;
  code:
    | 'missing_paragraph'
    | 'duplicated_paragraph'
    | 'dropped_sentence'
    | 'omitted_dialogue';
  duplicateOfParagraphIndex?: number;
  severity: 'high';
  description: string;
  englishExcerpt: string;
  banglaExcerpt: string;
  sourceSentenceCount: number;
  banglaSentenceCount: number;
  findingSignature: string;
}

export interface ChapterCoverageLintResult {
  findings: CoverageFinding[];
  issues: VerificationIssue[];
  hardFlagCount: number;
  hasDuplicateParagraph: boolean;
  hasDroppedSentenceOrDialogue: boolean;
  hasMissingParagraph: boolean;
}

function coverageFindingToIssue(f: CoverageFinding): VerificationIssue {
  return {
    id: f.id,
    severity: 'high',
    type: f.code === 'omitted_dialogue' ? 'omitted_dialogue' : 'missing_content',
    paragraphIndex: f.paragraphIndex,
    description: f.description,
    englishExcerpt: f.englishExcerpt,
    banglaExcerpt: f.banglaExcerpt,
    suggestedFix: undefined,
    resolved: false,
    source: 'deterministic_lint',
    termId: `coverage:${f.code}`,
    findingSignature: f.findingSignature,
  };
}

/**
 * Returns true if a `VerificationIssue` is an unresolved hard coverage flag
 * (missing paragraph, duplicated paragraph, dropped sentence, or omitted dialogue).
 */
export function isCoverageHardIssue(
  issue: Pick<VerificationIssue, 'source' | 'termId' | 'severity' | 'type' | 'resolved'>
): boolean {
  if (issue.resolved) return false;
  if (issue.source === 'deterministic_lint' && issue.termId?.startsWith('coverage:')) {
    return true;
  }
  return (
    issue.severity === 'high' &&
    (issue.type === 'missing_content' || issue.type === 'omitted_dialogue')
  );
}

/**
 * Deterministic sentence-level & paragraph-level coverage checker (Item 2):
 * - Missing paragraphs (non-empty English, blank Bangla)
 * - Duplicated paragraphs (Bangla repeats an earlier paragraph while English differs)
 * - Dropped sentences / omitted dialogue inside a paragraph (sentence-count & word-ratio
 *   plus anchor checks — question marks, quotes, numbers, locked glossary terms)
 */
export function lintChapterCoverage(
  paragraphs: ReadonlyArray<ParagraphPair>,
  options?: {
    glossary?: ReadonlyArray<TerminologyMemoryItem>;
  }
): ChapterCoverageLintResult {
  const findings: CoverageFinding[] = [];
  const glossary = options?.glossary ?? [];

  let hasDuplicateParagraph = false;
  let hasDroppedSentenceOrDialogue = false;
  let hasMissingParagraph = false;

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    const pIdx = typeof p.index === 'number' ? p.index : i;
    const eng = (p.englishText ?? '').trim();
    const bn = normBn(p.banglaText ?? '');
    const enSents = splitEnglishSentencesReliable(eng);
    const bnSents = splitBanglaSentencesReliable(bn);

    if (!eng) continue;

    // 1. Missing paragraph
    if (!bn || p.missingTranslation) {
      hasMissingParagraph = true;
      findings.push({
        id: `cov-missing-p${pIdx}`,
        paragraphIndex: pIdx,
        displayParagraphNumber: pIdx + 1,
        code: 'missing_paragraph',
        severity: 'high',
        description: `[Coverage Flag — Missing Paragraph] Paragraph ${pIdx + 1} has English source text but no Bangla translation.`,
        englishExcerpt: makeExcerpt(eng),
        banglaExcerpt: '[MISSING]',
        sourceSentenceCount: enSents.length,
        banglaSentenceCount: 0,
        findingSignature: `deterministic_lint::coverage::missing_paragraph::p${pIdx}`,
      });
      continue;
    }

    // 2. Duplicated paragraph check against all earlier paragraphs
    let matchedDupIdx: number | undefined;
    let bestDupSim = 0;
    for (let j = 0; j < i; j++) {
      const prev = paragraphs[j];
      const prevBn = normBn(prev.banglaText ?? '');
      const prevEn = (prev.englishText ?? '').trim();
      if (!prevBn) continue;

      const exactBnMatch = prevBn === bn;
      const bnSim = exactBnMatch ? 1 : computeBanglaTextSimilarity(prevBn, bn);
      const enSim = computeEnglishTextSimilarity(prevEn, eng);

      // Avoid false-positives on short distinct numbered lines (e.g. "Paragraph 1." vs "Paragraph 2.")
      const prevBnDigits = banglaDigitsToAscii(prevBn).match(/\d+/g)?.join(',') ?? '';
      const curBnDigits = banglaDigitsToAscii(bn).match(/\d+/g)?.join(',') ?? '';
      const hasDistinctMatchingDigits =
        prevBnDigits.length > 0 && curBnDigits.length > 0 && prevBnDigits !== curBnDigits;
      const isShortLine = countWordsSimple(bn) <= 5;
      const dupThreshold = isShortLine ? 0.95 : 0.78;

      const isLongEnough = bn.length >= 12 || exactBnMatch;
      if (
        isLongEnough &&
        !hasDistinctMatchingDigits &&
        (exactBnMatch || bnSim >= dupThreshold) &&
        enSim < 0.55
      ) {
        if (bnSim > bestDupSim) {
          bestDupSim = bnSim;
          matchedDupIdx = typeof prev.index === 'number' ? prev.index : j;
        }
      }
    }

    if (matchedDupIdx !== undefined) {
      hasDuplicateParagraph = true;
      const pct = Math.round(bestDupSim * 100);
      findings.push({
        id: `cov-dup-p${pIdx}-of-p${matchedDupIdx}`,
        paragraphIndex: pIdx,
        displayParagraphNumber: pIdx + 1,
        code: 'duplicated_paragraph',
        duplicateOfParagraphIndex: matchedDupIdx,
        severity: 'high',
        description: `[Coverage Flag — Duplicated Paragraph] Paragraph ${pIdx + 1} duplicates Paragraph ${matchedDupIdx + 1} (${pct}% Bangla similarity) instead of translating its own English lines.`,
        englishExcerpt: makeExcerpt(eng),
        banglaExcerpt: makeExcerpt(bn),
        sourceSentenceCount: enSents.length,
        banglaSentenceCount: bnSents.length,
        findingSignature: `deterministic_lint::coverage::duplicated_paragraph::p${pIdx}::dup_of_p${matchedDupIdx}`,
      });
      continue;
    }

    // 3. Sentence-level alignment & omitted dialogue check
    const enQuotes = extractSimpleQuotes(eng);
    const bnQuotes = extractSimpleQuotes(bn);
    const enWords = countWordsSimple(eng);
    const bnWords = countWordsSimple(bn);
    const wordRatio = bnWords / Math.max(1, enWords);
    const bnAsciiDigits = banglaDigitsToAscii(bn);

    // Check which English sentences contain verifiable anchors missing in Bangla
    const unmappedAnchorSents: string[] = [];
    for (const s of enSents) {
      const sentHasQuestion = s.includes('?') && !bn.includes('?');
      const sentDigits = s.match(/\b\d{2,}\b/g) ?? [];
      const sentMissingDigit = sentDigits.some((d) => {
        const nVal = Number.parseInt(d, 10);
        if (Number.isFinite(nVal) && nVal >= 0 && nVal <= 100) {
          return !banglaContainsValue(bn, bnAsciiDigits, nVal);
        }
        return !bnAsciiDigits.includes(d);
      });
      const sentMissingGlossary = glossary.some((g) => {
        if (!g.lockedByUser) return false;
        const surf = getSurfaceEnTerm(g.englishTerm);
        if (!surf || surf.length < 3) return false;
        const re = new RegExp(`\\b${escapeRegExp(surf)}\\b`, 'i');
        if (!re.test(s)) return false;
        const bnForms = [g.banglaTranslation, ...(g.acceptedAlternatives ?? [])]
          .map((x) => normBn(x))
          .filter(Boolean);
        return bnForms.length > 0 && !bnForms.some((f) => bn.includes(f));
      });
      if (sentHasQuestion || sentMissingDigit || sentMissingGlossary) {
        unmappedAnchorSents.push(s);
      }
    }

    // 3a. Omitted dialogue check (allow split-quote merges when quoted word mass is preserved)
    const enQuoteWords = enQuotes.reduce(
      (acc, q) => acc + countWordsSimple(q.inner),
      0
    );
    const bnQuoteWords = bnQuotes.reduce(
      (acc, q) => acc + countWordsSimple(q.inner),
      0
    );
    const quoteWordRatio = bnQuoteWords / Math.max(1, enQuoteWords);
    const hasMissingDialogueQuote =
      enQuotes.length > bnQuotes.length &&
      ((bnQuotes.length === 0 && enQuoteWords >= 3) ||
        (bnQuotes.length > 0 && quoteWordRatio < 0.6 && wordRatio < 0.72));

    if (hasMissingDialogueQuote) {
      hasDroppedSentenceOrDialogue = true;
      const candidateQuote =
        enQuotes[enQuotes.length - 1]?.text ?? enSents[enSents.length - 1] ?? eng;
      findings.push({
        id: `cov-dialogue-p${pIdx}`,
        paragraphIndex: pIdx,
        displayParagraphNumber: pIdx + 1,
        code: 'omitted_dialogue',
        severity: 'high',
        description: `[Coverage Flag — Omitted Dialogue] Paragraph ${pIdx + 1} has ${enQuotes.length} quoted dialogue segment(s) in English but only ${bnQuotes.length} in Bangla (${bnWords}/${enWords} words). Check for a silently dropped spoken line.`,
        englishExcerpt: makeExcerpt(candidateQuote),
        banglaExcerpt: makeExcerpt(bn),
        sourceSentenceCount: enSents.length,
        banglaSentenceCount: bnSents.length,
        findingSignature: `deterministic_lint::coverage::omitted_dialogue::p${pIdx}::eq${enQuotes.length}::bq${bnQuotes.length}`,
      });
      continue;
    }

    // 3b. Severe content deficit even if sentence count happens to match
    const severeWordDeficit = enWords >= 20 && wordRatio < 0.45;

    // 3c. Sentence-count drop (allows faithful Bangla 2-into-1 merges with wordRatio >= 0.62)
    const sentDropWithDeficit =
      enSents.length >= 2 &&
      bnSents.length < enSents.length &&
      (wordRatio < 0.62 ||
        (enSents.length >= 3 &&
          bnSents.length <= enSents.length - 2 &&
          wordRatio < 0.72) ||
        unmappedAnchorSents.length > 0);

    if (severeWordDeficit || sentDropWithDeficit) {
      hasDroppedSentenceOrDialogue = true;
      const bestUnmappedExcerpt =
        unmappedAnchorSents[0] ??
        (enSents.length >= 2
          ? enSents[enSents.length - 1]
          : eng);
      const ratioPct = Math.round(wordRatio * 100);
      findings.push({
        id: `cov-dropped-p${pIdx}`,
        paragraphIndex: pIdx,
        displayParagraphNumber: pIdx + 1,
        code: 'dropped_sentence',
        severity: 'high',
        description: `[Coverage Flag — Dropped Sentence / Line] Paragraph ${pIdx + 1} has ${enSents.length} English sentence(s) (${enWords} words) but only ${bnSents.length} Bangla sentence(s) (${bnWords} words, ${ratioPct}% length). One or more source lines appear silently dropped.`,
        englishExcerpt: makeExcerpt(bestUnmappedExcerpt),
        banglaExcerpt: makeExcerpt(bn),
        sourceSentenceCount: enSents.length,
        banglaSentenceCount: bnSents.length,
        findingSignature: `deterministic_lint::coverage::dropped_sentence::p${pIdx}::es${enSents.length}::bs${bnSents.length}`,
      });
    }
  }

  return {
    findings,
    issues: findings.map(coverageFindingToIssue),
    hardFlagCount: findings.length,
    hasDuplicateParagraph,
    hasDroppedSentenceOrDialogue,
    hasMissingParagraph,
  };
}

// ============================================================================
// Item 3 — Exact Numbers, Odds Expressions, Dates, Measurements & Quoted Digits
// ============================================================================

export interface OddsDateDigitFinding {
  id: string;
  paragraphIndex: number;
  displayParagraphNumber: number;
  kind: 'odds' | 'quoted_digits' | 'date' | 'measurement';
  expectedText: string;
  detectedBanglaText?: string;
  severity: 'high';
  description: string;
  englishExcerpt: string;
  banglaExcerpt: string;
  termId: string;
  findingSignature: string;
}

const ENGLISH_SMALL_NUM_WORDS: Record<string, number> = {
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  twelve: 12,
  twenty: 20,
  fifty: 50,
  hundred: 100,
  thousand: 1000,
};

const BANGLA_MONTH_HINTS: Record<string, string[]> = {
  january: ['জানুয়ারি', 'জানুয়ারি', 'জানুয়ারী'],
  february: ['ফেব্রুয়ারি', 'ফেব্রুয়ারি', 'ফেব্রুয়ারী'],
  march: ['মার্চ'],
  april: ['এপ্রিল'],
  may: ['মে'],
  june: ['জুন'],
  july: ['জুলাই'],
  august: ['আগস্ট', 'অগাস্ট'],
  september: ['সেপ্টেম্বর'],
  october: ['অক্টোবর'],
  november: ['নভেম্বর'],
  december: ['ডিসেম্বর'],
};

const BANGLA_NUMBER_WORD_BY_VALUE: Record<number, string[]> = {
  0: ['শূন্য', '০'],
  1: ['এক', '১', 'পহেলা', 'প্রথম'],
  2: ['দুই', 'দু', '২', 'দোসরা', 'দ্বিতীয়'],
  3: ['তিন', '৩', 'তেসরা', 'তৃতীয়'],
  4: ['চার', '৪', 'চৌঠা', 'চতুর্থ'],
  5: ['পাঁচ', '৫', 'পঞ্চম'],
  6: ['ছয়', 'ছয়', '৬', 'ষষ্ঠ'],
  7: ['সাত', '৭', 'সপ্তম'],
  8: ['আট', '৮', 'অষ্টম'],
  9: ['নয়', 'নয়', '৯', 'নবম'],
  10: ['দশ', '১০', 'দশম'],
  11: ['এগারো', 'এগার', '১১'],
  12: ['বারো', 'বার', '১২'],
  13: ['তেরো', 'তের', '১৩'],
  14: ['চৌদ্দ', '১৪'],
  15: ['পনেরো', 'পনের', '১৫'],
  16: ['ষোলো', 'ষোল', '১৬'],
  17: ['সতেরো', 'সতের', '১৭'],
  18: ['আঠারো', 'আঠার', '১৮'],
  19: ['উনিশ', '১৯'],
  20: ['বিশ', 'কুড়ি', '২০'],
  21: ['একুশ', '২১'],
  22: ['বাইশ', '২২'],
  23: ['তেইশ', '২৩'],
  24: ['চব্বিশ', '২৪'],
  25: ['পঁচিশ', '২৫'],
  26: ['ছাব্বিশ', '২৬'],
  27: ['সাতাশ', '২৭'],
  28: ['আটাশ', '২৮'],
  29: ['ঊনত্রিশ', 'উনত্রিশ', '২৯'],
  30: ['ত্রিশ', '৩০'],
  31: ['একত্রিশ', '৩১'],
  32: ['বত্রিশ', '৩২'],
  33: ['তেত্রিশ', '৩৩'],
  34: ['চৌত্রিশ', '৩৪'],
  35: ['পঁয়ত্রিশ', 'পঁয়ত্রিশ', '৩৫'],
  36: ['ছত্রিশ', '৩৬'],
  37: ['সাঁইত্রিশ', 'সাঁইত্রিস', '৩৭'],
  38: ['আটত্রিশ', '৩৮'],
  39: ['ঊনচল্লিশ', 'উনচল্লিশ', '৩৯'],
  40: ['চল্লিশ', '৪০'],
  41: ['একচল্লিশ', '৪১'],
  42: ['বিয়াল্লিশ', 'বিয়াল্লিশ', '৪২'],
  43: ['তেতাল্লিশ', '৪৩'],
  44: ['চুয়াল্লিশ', 'চুয়াল্লিশ', '৪৪'],
  45: ['পঁয়তাল্লিশ', 'পঁয়তাল্লিশ', '৪৫'],
  46: ['ছেচল্লিশ', '৪৬'],
  47: ['সাতচল্লিশ', '৪৭'],
  48: ['আটচল্লিশ', '৪৮'],
  49: ['ঊনপঞ্চাশ', 'উনপঞ্চাশ', '৪৯'],
  50: ['পঞ্চাশ', '৫০'],
  51: ['একান্ন', '৫১'],
  52: ['বায়ান্ন', 'বায়ান্ন', '৫২'],
  53: ['তিপ্পান্ন', '৫৩'],
  54: ['চুয়ান্ন', 'চুয়ান্ন', '৫৪'],
  55: ['পঞ্চান্ন', '৫৫'],
  56: ['ছাপ্পান্ন', '৫৬'],
  57: ['সাতান্ন', '৫৭'],
  58: ['আটান্ন', '৫৮'],
  59: ['ঊনষাট', 'উনষাট', '৫৯'],
  60: ['ষাট', '৬০'],
  61: ['একষট্টি', '৬১'],
  62: ['বাষট্টি', '৬২'],
  63: ['তেষট্টি', '৬৩'],
  64: ['চৌষট্টি', '৬৪'],
  65: ['পঁয়ষট্টি', 'পঁয়ষট্টি', '৬৫'],
  66: ['ছেষট্টি', '৬৬'],
  67: ['সাতষট্টি', '৬৭'],
  68: ['আটষট্টি', '৬৮'],
  69: ['ঊনসত্তর', 'উনসত্তর', '৬৯'],
  70: ['সত্তর', '৭০'],
  71: ['একাত্তর', '৭১'],
  72: ['বাহাত্তর', '৭২'],
  73: ['তিয়াত্তর', 'তিয়াত্তর', '৭৩'],
  74: ['চুয়াত্তর', 'চুয়াত্তর', '৭৪'],
  75: ['পঁচাত্তর', '৭৫'],
  76: ['ছিয়াত্তর', 'ছিয়াত্তর', '৭৬'],
  77: ['সাতাত্তর', '৭৭'],
  78: ['আটাত্তর', '৭৮'],
  79: ['ঊনআশি', 'উনআশি', '৭৯'],
  80: ['আশি', '৮০'],
  81: ['একাশি', '৮১'],
  82: ['বিরাশি', '৮২'],
  83: ['তিরাশি', '৮৩'],
  84: ['চুরাশি', '৮৪'],
  85: ['পঁচাশি', '৮৫'],
  86: ['ছিয়াশি', 'ছিয়াশি', '৮৬'],
  87: ['সাতাশি', '৮৭'],
  88: ['আটাশি', 'আটআশি', '৮৮'],
  89: ['ঊননব্বই', 'উননব্বই', '৮৯'],
  90: ['নব্বই', '৯০'],
  91: ['একানব্বই', '৯১'],
  92: ['বিরানব্বই', '৯২'],
  93: ['তিরানব্বই', '৯৩'],
  94: ['চুরানব্বই', '৯৪'],
  95: ['পঁচানব্বই', '৯৫'],
  96: ['ছিয়ানব্বই', 'ছিয়ানব্বই', '৯৬'],
  97: ['সাতানব্বই', '৯৭'],
  98: ['আটানব্বই', '৯৮'],
  99: ['নিরানব্বই', '৯৯'],
  100: ['একশো', 'একশ', 'শত', '১০০'],
};

function banglaContainsValue(bnNorm: string, bnAscii: string, val: number): boolean {
  const valStr = String(val);
  if (new RegExp(`(?<!\\d)${valStr}(?!\\d)`).test(bnAscii)) {
    return true;
  }
  const forms = BANGLA_NUMBER_WORD_BY_VALUE[val];
  if (forms) {
    return forms.some((f) => bnNorm.includes(f));
  }
  return false;
}

/**
 * Checks odds expressions (`ten to one`, `one in ten`, `even chances`), quoted digit strings
 * / digit codes (`"84729"`, `'04-19-88'`), dates, and explicit measurements in a paragraph.
 */
export function lintParagraphOddsDatesAndDigits(
  paragraph:
    | ParagraphPair
    | { index?: number; englishText: string; banglaText: string; missingTranslation?: boolean },
  glossary: ReadonlyArray<TerminologyMemoryItem> = []
): OddsDateDigitFinding[] {
  const pIdx = typeof paragraph.index === 'number' ? paragraph.index : 0;
  const eng = normEn(paragraph.englishText ?? '');
  const bn = normBn(paragraph.banglaText ?? '');
  if (!eng || !bn || paragraph.missingTranslation) return [];

  const bnAscii = banglaDigitsToAscii(bn);
  const findings: OddsDateDigitFinding[] = [];

  // ------------------------------------------------------------------
  // 1. Odds expressions: "<N> to one" / "<N>-to-one"
  // ------------------------------------------------------------------
  const toOneRe = /\b(two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|hundred|thousand|\d+)[-\s]+to[-\s]+one\b/gi;
  let m: RegExpExecArray | null;
  while ((m = toOneRe.exec(eng)) !== null) {
    const matchedEn = m[0];
    const numRaw = m[1].toLowerCase();
    const nVal = /^\d+$/.test(numRaw)
      ? Number.parseInt(numRaw, 10)
      : (ENGLISH_SMALL_NUM_WORDS[numRaw] ?? 0);
    if (nVal < 2) continue;

    // Respect glossary-locked odds phrasing if defined (e.g., Part 1 locked phrasing)
    const matchingGlossary = glossary.find(
      (g) => getSurfaceEnTerm(g.englishTerm).toLowerCase() === matchedEn.toLowerCase().replace(/-/g, ' ')
    );
    if (matchingGlossary) {
      const approved = [
        matchingGlossary.banglaTranslation,
        ...(matchingGlossary.acceptedAlternatives ?? []),
      ]
        .map((x) => normBn(x))
        .filter(Boolean);
      if (approved.some((a) => bn.includes(a))) {
        continue;
      }
    }

    const flippedRe =
      nVal === 10
        ? /(সম্ভাবনা\s+দশে\s+এক|দশে\s+এক(?:\s+ভাগ)?|দশের\s+মধ্যে\s+এক(?:\s+ভাগ)?|দশ\s+ভাগের\s+এক(?:\s+ভাগ)?|এক[\s-]*দশমাংশ|১০[\s-]*এ\s*১|১০[\s-]*এর\s+মধ্যে\s+১|১\s*\/\s*১০|দশের\s+মধ্যে\s+নয়(?:\s+ভাগ)?|দশের\s+মধ্যে\s+নয়(?:\s+ভাগ)?|দশ\s+ভাগের\s+নয়(?:\s+ভাগ)?|দশ\s+ভাগের\s+নয়(?:\s+ভাগ)?|৯\s*\/\s*১০|৯\s+ভাগ\s+দশ|খুব\s+কম\s+সম্ভাবনা|সম্ভাবনা\s+নেই\s+বললেই\s+চলে|ক্ষীণ\s+সম্ভাবনা)/u
        : nVal === 5
          ? /(পাঁচে\s+এক|পাঁচের\s+মধ্যে\s+এক|পাঁচ\s+ভাগের\s+এক|৫[\s-]*এ\s*১|১\s*\/\s*৫|খুব\s+কম\s+সম্ভাবনা)/u
          : nVal === 100
            ? /(একশোতে\s+এক|একশতে\s+এক|শতে\s+এক|১০০[\s-]*এ\s*১|১\s*\/\s*১০০|খুব\s+কম\s+সম্ভাবনা)/u
            : /(খুব\s+কম\s+সম্ভাবনা|সম্ভাবনা\s+নেই\s+বললেই\s+চলে|ক্ষীণ\s+সম্ভাবনা)/u;

    const flippedMatch = flippedRe.exec(bn);
    if (flippedMatch) {
      const detected = flippedMatch[1].trim();
      const isWrongNineTenths = /নয়|নয়|৯/.test(detected);
      findings.push({
        id: `num-odds-p${pIdx}-${nVal}-to-1`,
        paragraphIndex: pIdx,
        displayParagraphNumber: pIdx + 1,
        kind: 'odds',
        expectedText: matchingGlossary?.banglaTranslation || `strong odds in favour (${nVal}:1)`,
        detectedBanglaText: detected,
        severity: 'high',
        description: isWrongNineTenths
          ? `[Odds / Idiom Mismatch] Paragraph ${pIdx + 1} renders "${matchedEn}" as "${detected}". Check exact odds phrasing: "${matchedEn}" means strong odds in favour (${matchingGlossary?.banglaTranslation ? `locked: "${matchingGlossary.banglaTranslation}"` : 'avoid stiff fraction "দশের মধ্যে নয় ভাগ"'}).`
          : `[Odds Flip] Paragraph ${pIdx + 1} flips "${matchedEn}" (strong odds in favour, ${nVal}:1) into "${detected}" (meaning 1-in-${nVal} or low odds). Keep the strong-odds-in-favour meaning${matchingGlossary?.banglaTranslation ? ` (locked: "${matchingGlossary.banglaTranslation}")` : ''}.`,
        englishExcerpt: makeExcerpt(eng),
        banglaExcerpt: detected,
        termId: `numerical:odds:${nVal}_to_1`,
        findingSignature: `deterministic_lint::numerical::odds::${nVal}_to_1::${detected}`,
      });
    }
  }

  // ------------------------------------------------------------------
  // 2. Odds expressions: "one (chance) in <N>"
  // ------------------------------------------------------------------
  const oneInRe = /\bone\s+(?:chance\s+)?in\s+(five|ten|twenty|fifty|hundred|thousand|\d+)\b/gi;
  while ((m = oneInRe.exec(eng)) !== null) {
    const matchedEn = m[0];
    const denomRaw = m[1].toLowerCase();
    const denomVal = /^\d+$/.test(denomRaw)
      ? Number.parseInt(denomRaw, 10)
      : (ENGLISH_SMALL_NUM_WORDS[denomRaw] ?? 0);
    if (denomVal < 2) continue;

    const reversedOdds =
      /(দশের\s+মধ্যে\s+নয়|দশের\s+মধ্যে\s+নয়|৯\s*\/\s*১০|পাঁচের\s+মধ্যে\s+চার|প্রায়\s+নিশ্চিত|দশ\s+গুণ\s+বেশি)/u.exec(
        bn
      );
    if (reversedOdds) {
      const detected = reversedOdds[1];
      findings.push({
        id: `num-odds-one-in-p${pIdx}-${denomVal}`,
        paragraphIndex: pIdx,
        displayParagraphNumber: pIdx + 1,
        kind: 'odds',
        expectedText: `1 in ${denomVal}`,
        detectedBanglaText: detected,
        severity: 'high',
        description: `[Odds Flip] Paragraph ${pIdx + 1} flips "${matchedEn}" (1-in-${denomVal} chance) into high odds "${detected}".`,
        englishExcerpt: makeExcerpt(eng),
        banglaExcerpt: detected,
        termId: `numerical:odds:one_in_${denomVal}`,
        findingSignature: `deterministic_lint::numerical::odds::one_in_${denomVal}::${detected}`,
      });
    }
  }

  // ------------------------------------------------------------------
  // 3. Odds expressions: "even chances" / "even odds" / "fifty-fifty"
  // ------------------------------------------------------------------
  const evenRe = /\b(?:even\s+chances?|even\s+odds|fifty[-\s]fifty|50[-\s/]50)\b/i;
  const evenMatch = evenRe.exec(eng);
  if (evenMatch) {
    const hasEqualOddsBn = /(সমান|আধাআধি|আধা[\s-]*আধি|অর্ধেক|পঞ্চাশ|ফিফটি|৫০)/u.test(bn) || /\b50\b/.test(bnAscii);
    const badOddsBn = /(দশে\s+এক|পাঁচে\s+এক|দশের\s+মধ্যে\s+নয়|দশের\s+মধ্যে\s+নয়|খুব\s+কম\s+সম্ভাবনা|বেশি\s+সম্ভাবনা|প্রায়\s+নিশ্চিত)/u.exec(bn);
    if (!hasEqualOddsBn && badOddsBn) {
      findings.push({
        id: `num-odds-even-p${pIdx}`,
        paragraphIndex: pIdx,
        displayParagraphNumber: pIdx + 1,
        kind: 'odds',
        expectedText: 'equal / 50-50 chances (সমান সম্ভাবনা / আধাআধি)',
        detectedBanglaText: badOddsBn[1],
        severity: 'high',
        description: `[Odds Flip] Paragraph ${pIdx + 1} translates "${evenMatch[0]}" (equal 50-50 odds) as "${badOddsBn[1]}".`,
        englishExcerpt: makeExcerpt(eng),
        banglaExcerpt: badOddsBn[1],
        termId: 'numerical:odds:even_chances',
        findingSignature: `deterministic_lint::numerical::odds::even_chances::${badOddsBn[1]}`,
      });
    }
  }

  // ------------------------------------------------------------------
  // 4. Quoted digit strings & structured digit codes (e.g., "84729", '04-19-88', "#42")
  //    Avoid matching apostrophes inside contractions (don't, it's, Behrman's).
  // ------------------------------------------------------------------
  const quotedDigitCandidates = new Set<string>();
  const collectQuotedDigits = (innerRaw: string) => {
    const inner = innerRaw.trim().replace(/[.,!?;:]+$/, '').trim();
    if (!inner) return;
    // Pure digit/code quoted literal (e.g., "84729", '04-19-88', "#42", "1907")
    if (/^[#]?\d[\d\-/.:\s]*\d$|^[#]?\d{2,}$/.test(inner)) {
      const token = inner.replace(/^#/, '').trim();
      if ((token.match(/\d/g) ?? []).length >= 2) {
        quotedDigitCandidates.add(token);
      }
      return;
    }
    // Explicit prefixed or structured digit code inside a longer quote
    const codeInsideRe = /#(\d{2,})|\b(\d{2,}(?:[-/]\d{2,})+)\b/g;
    let dm: RegExpExecArray | null;
    while ((dm = codeInsideRe.exec(inner)) !== null) {
      const token = (dm[1] ?? dm[2]).trim();
      if ((token.match(/\d/g) ?? []).length >= 2) {
        quotedDigitCandidates.add(token);
      }
    }
  };

  const doubleQuotedSpanRe = /[“"]([^“”"]{1,60})[”"]/g;
  while ((m = doubleQuotedSpanRe.exec(eng)) !== null) {
    collectQuotedDigits(m[1]);
  }
  const singleQuotedSpanRe =
    /(?:^|[^A-Za-z0-9])['‘]([^'‘’]{1,60})['’](?=$|[^A-Za-z0-9])/g;
  while ((m = singleQuotedSpanRe.exec(eng)) !== null) {
    collectQuotedDigits(m[1]);
  }

  // Also standalone formatted digit codes outside quotes (e.g., 420-11, 04-19-88)
  const codeRe = /\b\d{2,}(?:[-/]\d{2,})+\b/g;
  while ((m = codeRe.exec(eng)) !== null) {
    quotedDigitCandidates.add(m[0]);
  }

  for (const expectedDigits of quotedDigitCandidates) {
    const compactExpected = expectedDigits.replace(/[-/.:]/g, '');
    const exactPresent =
      bnAscii.includes(expectedDigits) || bnAscii.includes(compactExpected);
    if (!exactPresent) {
      // Find any close garbled digit run in Bangla (same length or sharing digits)
      const bnDigitRuns = bnAscii.match(/\d[\d\-/.:]*\d|\b\d{2,}\b/g) ?? [];
      let detectedGarbled: string | undefined;
      for (const run of bnDigitRuns) {
        const compactRun = run.replace(/[-/.:]/g, '');
        if (
          compactRun.length === compactExpected.length ||
          levenshteinSimilarity(compactRun, compactExpected) >= 0.4
        ) {
          // Recover original Bangla-digit slice for display
          const runIdx = bnAscii.indexOf(run);
          detectedGarbled =
            runIdx !== -1 ? bn.slice(runIdx, runIdx + run.length) : run;
          break;
        }
      }

      findings.push({
        id: `num-quoted-p${pIdx}-${compactExpected}`,
        paragraphIndex: pIdx,
        displayParagraphNumber: pIdx + 1,
        kind: 'quoted_digits',
        expectedText: expectedDigits,
        detectedBanglaText: detectedGarbled,
        severity: 'high',
        description: detectedGarbled
          ? `[Garbled Digit String] Paragraph ${pIdx + 1} expected exact digit string "${expectedDigits}" but found "${detectedGarbled}".`
          : `[Missing Digit String] Paragraph ${pIdx + 1} omits or alters exact digit string "${expectedDigits}".`,
        englishExcerpt: expectedDigits,
        banglaExcerpt: detectedGarbled ?? makeExcerpt(bn),
        termId: `numerical:quoted_digits:${compactExpected}`,
        findingSignature: `deterministic_lint::numerical::quoted_digits::${compactExpected}::${detectedGarbled ?? 'missing'}`,
      });
    }
  }

  // ------------------------------------------------------------------
  // 5. Explicit Dates (Month + Day, Day + Month, 4-digit Years)
  // ------------------------------------------------------------------
  const monthNamesPattern = Object.keys(BANGLA_MONTH_HINTS).join('|');
  const monthDayRe = new RegExp(
    `\\b(${monthNamesPattern})\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b|\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${monthNamesPattern})\\b`,
    'gi'
  );
  while ((m = monthDayRe.exec(eng)) !== null) {
    const dayStr = m[2] ?? m[3];
    const monthStr = (m[1] ?? m[4]).toLowerCase();
    const dayVal = Number.parseInt(dayStr, 10);
    if (!Number.isFinite(dayVal) || dayVal < 1 || dayVal > 31) continue;

    if (!banglaContainsValue(bn, bnAscii, dayVal)) {
      findings.push({
        id: `num-date-p${pIdx}-${monthStr}-${dayVal}`,
        paragraphIndex: pIdx,
        displayParagraphNumber: pIdx + 1,
        kind: 'date',
        expectedText: m[0],
        severity: 'high',
        description: `[Date Mismatch / Missing] Paragraph ${pIdx + 1} contains date "${m[0]}" (day ${dayVal}) which is missing or altered in Bangla.`,
        englishExcerpt: m[0],
        banglaExcerpt: makeExcerpt(bn),
        termId: `numerical:date:${monthStr}_${dayVal}`,
        findingSignature: `deterministic_lint::numerical::date::${monthStr}_${dayVal}`,
      });
    }
  }

  const yearRe = /\b(1[7-9]\d{2}|20\d{2})\b/g;
  while ((m = yearRe.exec(eng)) !== null) {
    const yr = m[1];
    if (quotedDigitCandidates.has(yr)) continue;
    if (!new RegExp(`(?<!\\d)${yr}(?!\\d)`).test(bnAscii)) {
      findings.push({
        id: `num-year-p${pIdx}-${yr}`,
        paragraphIndex: pIdx,
        displayParagraphNumber: pIdx + 1,
        kind: 'date',
        expectedText: yr,
        severity: 'high',
        description: `[Year Mismatch / Missing] Paragraph ${pIdx + 1} contains year "${yr}" which does not appear with the same value in Bangla.`,
        englishExcerpt: yr,
        banglaExcerpt: makeExcerpt(bn),
        termId: `numerical:date:year_${yr}`,
        findingSignature: `deterministic_lint::numerical::date::year_${yr}`,
      });
    }
  }

  // ------------------------------------------------------------------
  // 6. Explicit Measurements (<number> <unit>)
  // ------------------------------------------------------------------
  const measRe =
    /\b(\d+(?:\.\d+)?)\s*(feet|foot|inches|inch|yards|yard|miles|mile|meters|metres|centimeters|centimetres|kilometers|kilometres|pounds|ounces|kilograms|grams|gallons|liters|litres|degrees|percent|%)(?=\b|$)/gi;
  while ((m = measRe.exec(eng)) !== null) {
    const rawNum = m[1];
    const numVal = Number(rawNum);
    if (!Number.isFinite(numVal)) continue;
    if (Number.isInteger(numVal) && banglaContainsValue(bn, bnAscii, numVal)) continue;
    if (!Number.isInteger(numVal) && bnAscii.includes(rawNum)) continue;

    findings.push({
      id: `num-meas-p${pIdx}-${rawNum}-${m[2].toLowerCase()}`,
      paragraphIndex: pIdx,
      displayParagraphNumber: pIdx + 1,
      kind: 'measurement',
      expectedText: m[0],
      severity: 'high',
      description: `[Measurement Mismatch / Missing] Paragraph ${pIdx + 1} contains measurement "${m[0]}" whose exact numeric value (${rawNum}) is missing or altered in Bangla.`,
      englishExcerpt: m[0],
      banglaExcerpt: makeExcerpt(bn),
      termId: `numerical:measurement:${rawNum}`,
      findingSignature: `deterministic_lint::numerical::measurement::${rawNum}::${m[2].toLowerCase()}`,
    });
  }

  return findings;
}

// ============================================================================
// Item 4 — Pronoun / Register (Singular/Plural + Intra-Chapter Shifts) & Kinship
// ============================================================================

export interface SecondPersonNumberProfile {
  hasSingular: boolean;
  hasPlural: boolean;
  singularForms: string[];
  pluralForms: string[];
  families: Set<'apni' | 'tumi' | 'tui'>;
}

const BN_APNI_SING = /(?:^|[^\u0980-\u09FF])(আপনি|আপনাকে|আপনার|আপনায়)(?=$|[^\u0980-\u09FF])/gu;
const BN_APNI_PLUR = /(?:^|[^\u0980-\u09FF])(আপনারা|আপনাদের|আপনাদেরকে)(?=$|[^\u0980-\u09FF])/gu;
const BN_TUMI_SING = /(?:^|[^\u0980-\u09FF])(তুমি|তোমাকে|তোমার|তোমায়|তোমায়)(?=$|[^\u0980-\u09FF])/gu;
const BN_TUMI_PLUR = /(?:^|[^\u0980-\u09FF])(তোমরা|তোমাদের|তোমাদেরকে)(?=$|[^\u0980-\u09FF])/gu;
const BN_TUI_SING = /(?:^|[^\u0980-\u09FF])(তুই|তোকে|তোর)(?=$|[^\u0980-\u09FF])/gu;
const BN_TUI_PLUR = /(?:^|[^\u0980-\u09FF])(তোরা|তোদের|তোদেরকে)(?=$|[^\u0980-\u09FF])/gu;

export function extractSecondPersonNumberProfile(
  banglaQuote: string
): SecondPersonNumberProfile {
  const norm = normBn(banglaQuote);
  const singularForms: string[] = [];
  const pluralForms: string[] = [];
  const families = new Set<'apni' | 'tumi' | 'tui'>();

  const collect = (re: RegExp, target: string[], fam: 'apni' | 'tumi' | 'tui') => {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(norm)) !== null) {
      target.push(m[1]);
      families.add(fam);
    }
  };

  collect(BN_APNI_SING, singularForms, 'apni');
  collect(BN_APNI_PLUR, pluralForms, 'apni');
  collect(BN_TUMI_SING, singularForms, 'tumi');
  collect(BN_TUMI_PLUR, pluralForms, 'tumi');
  collect(BN_TUI_SING, singularForms, 'tui');
  collect(BN_TUI_PLUR, pluralForms, 'tui');

  return {
    hasSingular: singularForms.length > 0,
    hasPlural: pluralForms.length > 0,
    singularForms: Array.from(new Set(singularForms)),
    pluralForms: Array.from(new Set(pluralForms)),
    families,
  };
}

export function englishQuoteAddressesPlural(enQuote: string): boolean {
  const q = normEn(enQuote);
  return (
    /\b(?:you\s+(?:two|three|four|all|both|guys|girls|boys|folks|people|lot|children|kids)|all\s+of\s+you|both\s+of\s+you|neither\s+of\s+you|none\s+of\s+you|ladies|gentlemen|friends|children|my\s+dears|everyone|everybody|every\s+one\s+of\s+you)\b/i.test(
      q
    ) ||
    /\b[A-Z][a-z]+\s+and\s+[A-Z][a-z]+\b/.test(q)
  );
}

function famToRegister(fam: 'apni' | 'tumi' | 'tui'): BanglaSecondPersonRegister {
  if (fam === 'apni') return 'আপনি';
  if (fam === 'tumi') return 'তুমি';
  return 'তুই';
}

const AMBIGUOUS_KINSHIP_SPECS: ReadonlyArray<{
  englishKey: string;
  englishRe: RegExp;
  validBanglaForms: string[];
  wrongFlattenedForms: string[];
  label: string;
}> = [
  {
    englishKey: 'uncle',
    englishRe: /\buncles?\b/i,
    validBanglaForms: ['চাচা', 'কাকা', 'মামা', 'ফুফা', 'পিসে', 'খালু', 'মেসো', 'জ্যাঠা', 'জ্যেঠা'],
    wrongFlattenedForms: ['বাবা', 'দাদা', 'নানা'],
    label: 'uncle (চাচা/মামা/খালু/ফুফা/পিসে/জ্যাঠা)',
  },
  {
    englishKey: 'aunt',
    englishRe: /\baunts?(?:ie|y)?\b/i,
    validBanglaForms: ['চাচি', 'চাচী', 'কাকি', 'কাকী', 'মামি', 'মামী', 'ফুফু', 'ফুপু', 'পিসি', 'পিসী', 'খালা', 'মাসি', 'মাসী', 'জেঠি', 'জ্যেঠি'],
    wrongFlattenedForms: ['মা', 'দিদি', 'দাদি', 'নানি'],
    label: 'aunt (চাচি/মামি/খালা/ফুফু/মাসি/পিসি)',
  },
  {
    englishKey: 'cousin',
    englishRe: /\bcousins?\b/i,
    validBanglaForms: [
      'চাচাতো ভাই',
      'চাচাতো বোন',
      'মামাতো ভাই',
      'মামাতো বোন',
      'ফুফাতো ভাই',
      'ফুফাতো বোন',
      'খালাতো ভাই',
      'খালাতো বোন',
      'খুড়তুতো ভাই',
      'খুড়তুতো বোন',
      'পিসতুতো ভাই',
      'পিসতুতো বোন',
      'মাসতুতো ভাই',
      'মাসতুতো বোন',
      'জ্যাঠতুতো ভাই',
      'জ্যাঠতুতো বোন',
      'কাজিন',
    ],
    wrongFlattenedForms: [],
    label: 'cousin (চাচাতো/মামাতো/খালাতো/ফুফাতো ভাই বা বোন)',
  },
  {
    englishKey: 'grandfather',
    englishRe: /\bgrandfathers?\b/i,
    validBanglaForms: ['দাদা', 'দাদু', 'নানা', 'নানু', 'ঠাকুরদা'],
    wrongFlattenedForms: ['বাবা'],
    label: 'grandfather (দাদা/নানা/ঠাকুরদা)',
  },
  {
    englishKey: 'grandmother',
    englishRe: /\bgrandmothers?\b/i,
    validBanglaForms: ['দাদি', 'দাদী', 'দিদা', 'নানি', 'নানী', 'নানু', 'ঠাকুমা'],
    wrongFlattenedForms: ['মা'],
    label: 'grandmother (দাদি/নানি/ঠাকুমা)',
  },
];

function detectSpeakerFromEn(
  enText: string,
  characters: ReadonlyArray<CharacterMemoryItem>
): string | undefined {
  for (const c of characters) {
    const name = normEn(c.englishName ?? '');
    if (!name) continue;
    const esc = escapeRegExp(name);
    if (
      new RegExp(
        `\\b${esc}\\s+(?:said|asked|replied|whispered|murmured|cried|called|answered|replied|laughed|added|continued|shouted|muttered|sighed)\\b`,
        'i'
      ).test(enText) ||
      new RegExp(
        `\\b(?:said|asked|replied|whispered|murmured|cried|called|answered|laughed|added|shouted|muttered)\\s+${esc}\\b`,
        'i'
      ).test(enText)
    ) {
      return name;
    }
  }
  return undefined;
}

/**
 * Extended chapter-level pronoun/register & kinship checker (Item 4):
 * - Detects singular/plural 2nd-person shifts (`তুমি` ↔ `তোমরা`, `আপনি` ↔ `আপনারা`, `তুই` ↔ `তোরা`)
 * - Detects intra-quote mixed registers (`আপনি` + `তুমি`, `তুমি` + `তুই`)
 * - Detects cross-paragraph register shifts (both with locked `directedAddressRules` AND for
 *   consistently attributed speaker→addressee pairs even before a rule is explicitly locked)
 * - Flags wrong/flattened kinship (`cousin` → bare `ভাই`/`বোন`), cross-paragraph kinship drift
 *   (`চাচা` vs `মামা`), and unlocked ambiguous kinship terms for owner decision.
 */
export function lintChapterRegisterAndKinship(
  paragraphs: ReadonlyArray<ParagraphPair>,
  options?: {
    characters?: ReadonlyArray<CharacterMemoryItem>;
    storyContext?: StoryContextProfile | null;
    directedAddressRules?: ReadonlyArray<DirectedAddressRule>;
    glossary?: ReadonlyArray<TerminologyMemoryItem>;
  }
): VerificationIssue[] {
  const issues: VerificationIssue[] = [];
  const characters = options?.characters ?? [];
  const glossary = options?.glossary ?? [];
  const rules: DirectedAddressRule[] = mergeAndDeduplicateDirectedAddressRules(
    options?.storyContext?.directedAddressRules,
    options?.directedAddressRules
  );

  // Track chapter-wide register observations per speaker (and global dominant register)
  const speakerRegisterHistory = new Map<
    string,
    { firstParaIdx: number; register: BanglaSecondPersonRegister; speaker: string }
  >();
  let firstUnattributedReg: { paraIdx: number; register: BanglaSecondPersonRegister } | undefined;

  // Track kinship renderings per English kinship key across paragraphs
  const kinshipHistory = new Map<
    string,
    Array<{ paragraphIndex: number; form: string }>
  >();

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    const pIdx = typeof p.index === 'number' ? p.index : i;
    const eng = (p.englishText ?? '').trim();
    const bn = normBn(p.banglaText ?? '');
    if (!eng || !bn || p.missingTranslation) continue;

    const enQuotes = extractSimpleQuotes(eng);
    const bnQuotes = extractSimpleQuotes(bn);

    const detectedSpeaker = detectSpeakerFromEn(eng, characters);

    for (let qIdx = 0; qIdx < bnQuotes.length; qIdx++) {
      const bnQ = bnQuotes[qIdx];
      const enQ = enQuotes[qIdx] ?? enQuotes[0];
      const profile = extractSecondPersonNumberProfile(bnQ.inner);
      const enIsPlural = enQ ? englishQuoteAddressesPlural(enQ.inner) : false;

      // 4A. Intra-quote register mixing (e.g., আপনি + তুমি or তুমি + তুই)
      if (profile.families.size > 1) {
        const fams = Array.from(profile.families).map(famToRegister).join(' / ');
        issues.push({
          id: `reg-intra-mix-p${pIdx}-q${qIdx}`,
          severity: 'high',
          type: 'character_reference',
          paragraphIndex: pIdx,
          description: `[Register Shift] Paragraph ${pIdx + 1} mixes incompatible 2nd-person pronoun registers (${fams}) inside the same dialogue line.`,
          englishExcerpt: makeExcerpt(enQ?.text ?? eng, 140),
          banglaExcerpt: makeExcerpt(bnQ.text, 140),
          suggestedFix: undefined,
          resolved: false,
          source: 'deterministic_lint',
          termId: `register:intra_quote_mix:${pIdx}:${qIdx}`,
          findingSignature: `deterministic_lint::register::intra_quote_mix::p${pIdx}::q${qIdx}`,
        });
      }

      // 4B. Singular / plural shift inside a single quote when English addresses one person
      if (profile.hasSingular && profile.hasPlural && !enIsPlural) {
        issues.push({
          id: `reg-num-mix-p${pIdx}-q${qIdx}`,
          severity: 'high',
          type: 'character_reference',
          paragraphIndex: pIdx,
          description: `[Pronoun Number Shift] Paragraph ${pIdx + 1} mixes singular (${profile.singularForms.join(', ')}) and plural (${profile.pluralForms.join(', ')}) 2nd-person pronouns for a singular addressee.`,
          englishExcerpt: makeExcerpt(enQ?.text ?? eng, 140),
          banglaExcerpt: makeExcerpt(bnQ.text, 140),
          suggestedFix: undefined,
          resolved: false,
          source: 'deterministic_lint',
          termId: `register:number_shift:${pIdx}:${qIdx}`,
          findingSignature: `deterministic_lint::register::number_shift::p${pIdx}::q${qIdx}`,
        });
      } else if (profile.hasPlural && !enIsPlural) {
        // Check locked singular rule or speaker history
        const matchingRule = detectedSpeaker
          ? rules.find(
              (r) =>
                r.speaker.toLowerCase() === detectedSpeaker.toLowerCase() &&
                (r.grammaticalNumber ?? 'singular') === 'singular'
            )
          : rules.find((r) => (r.grammaticalNumber ?? 'singular') === 'singular');

        if (matchingRule) {
          issues.push({
            id: `reg-num-rule-p${pIdx}-q${qIdx}`,
            severity: 'high',
            type: 'character_reference',
            paragraphIndex: pIdx,
            description: `[Pronoun Number Shift] Paragraph ${pIdx + 1} uses plural address (${profile.pluralForms.join(', ')}) where "${matchingRule.speaker} → ${matchingRule.addressee}" is locked to singular "${matchingRule.defaultRegister}".`,
            englishExcerpt: makeExcerpt(enQ?.text ?? eng, 140),
            banglaExcerpt: makeExcerpt(bnQ.text, 140),
            expectedBangla: matchingRule.defaultRegister,
            detectedBanglaVariant: profile.pluralForms[0],
            suggestedFix: undefined,
            resolved: false,
            source: 'deterministic_lint',
            termId: `register:plural_violation:${pIdx}:${qIdx}`,
            findingSignature: `deterministic_lint::register::plural_violation::p${pIdx}::q${qIdx}`,
          });
        }
      }

      // 4C. Cross-paragraph register consistency against locked rules OR established chapter history
      if (profile.families.size === 1) {
        const [fam] = Array.from(profile.families);
        const foundReg = famToRegister(fam);

        // Rule check when speaker is known and unique addressee lock exists
        if (detectedSpeaker) {
          const speakerRules = rules.filter(
            (r) => r.speaker.toLowerCase() === detectedSpeaker.toLowerCase()
          );
          if (speakerRules.length === 1 && speakerRules[0].defaultRegister !== foundReg) {
            const rule = speakerRules[0];
            issues.push({
              id: `reg-rule-shift-p${pIdx}-q${qIdx}`,
              severity: 'high',
              type: 'character_reference',
              paragraphIndex: pIdx,
              description: `[Register Shift] Paragraph ${pIdx + 1} shifts "${rule.speaker} → ${rule.addressee}" from locked "${rule.defaultRegister}" to "${foundReg}".`,
              englishExcerpt: makeExcerpt(enQ?.text ?? eng, 140),
              banglaExcerpt: makeExcerpt(bnQ.text, 140),
              expectedBangla: rule.defaultRegister,
              detectedBanglaVariant: foundReg,
              suggestedFix: undefined,
              resolved: false,
              source: 'deterministic_lint',
              termId: `register:rule_shift:${pIdx}:${qIdx}`,
              findingSignature: `deterministic_lint::register::rule_shift::p${pIdx}::q${qIdx}::${rule.speaker}->${rule.addressee}`,
            });
          } else {
            const spKey = detectedSpeaker.toLowerCase();
            const prev = speakerRegisterHistory.get(spKey);
            if (!prev) {
              speakerRegisterHistory.set(spKey, {
                firstParaIdx: pIdx,
                register: foundReg,
                speaker: detectedSpeaker,
              });
            } else if (prev.register !== foundReg && speakerRules.length === 0) {
              issues.push({
                id: `reg-drift-p${pIdx}-q${qIdx}`,
                severity: 'high',
                type: 'character_reference',
                paragraphIndex: pIdx,
                description: `[Register Shift] Paragraph ${pIdx + 1}: ${prev.speaker} shifts 2nd-person register from "${prev.register}" (established in Paragraph ${prev.firstParaIdx + 1}) to "${foundReg}".`,
                englishExcerpt: makeExcerpt(enQ?.text ?? eng, 140),
                banglaExcerpt: makeExcerpt(bnQ.text, 140),
                expectedBangla: prev.register,
                detectedBanglaVariant: foundReg,
                suggestedFix: undefined,
                resolved: false,
                source: 'deterministic_lint',
                termId: `register:chapter_drift:${spKey}:${pIdx}`,
                findingSignature: `deterministic_lint::register::chapter_drift::${spKey}::p${pIdx}::${prev.register}->${foundReg}`,
              });
            }
          }
        } else if (characters.length <= 2 && rules.length === 1) {
          const singleRule = rules[0];
          if (singleRule.defaultRegister !== foundReg) {
            issues.push({
              id: `reg-single-rule-p${pIdx}-q${qIdx}`,
              severity: 'high',
              type: 'character_reference',
              paragraphIndex: pIdx,
              description: `[Register Shift] Paragraph ${pIdx + 1} uses "${foundReg}" where "${singleRule.speaker} → ${singleRule.addressee}" is locked to "${singleRule.defaultRegister}".`,
              englishExcerpt: makeExcerpt(enQ?.text ?? eng, 140),
              banglaExcerpt: makeExcerpt(bnQ.text, 140),
              expectedBangla: singleRule.defaultRegister,
              detectedBanglaVariant: foundReg,
              suggestedFix: undefined,
              resolved: false,
              source: 'deterministic_lint',
              termId: `register:single_rule_shift:${pIdx}:${qIdx}`,
              findingSignature: `deterministic_lint::register::single_rule_shift::p${pIdx}::q${qIdx}`,
            });
          }
        } else if (characters.length <= 2 && !detectedSpeaker) {
          if (!firstUnattributedReg) {
            firstUnattributedReg = { paraIdx: pIdx, register: foundReg };
          } else if (
            firstUnattributedReg.register !== foundReg &&
            rules.length === 0
          ) {
            issues.push({
              id: `reg-unattr-shift-p${pIdx}-q${qIdx}`,
              severity: 'high',
              type: 'character_reference',
              paragraphIndex: pIdx,
              description: `[Register Shift] Paragraph ${pIdx + 1} shifts dialogue register from "${firstUnattributedReg.register}" (Paragraph ${firstUnattributedReg.paraIdx + 1}) to "${foundReg}". Verify speaker pair and lock in Directed Address Rules.`,
              englishExcerpt: makeExcerpt(enQ?.text ?? eng, 140),
              banglaExcerpt: makeExcerpt(bnQ.text, 140),
              expectedBangla: firstUnattributedReg.register,
              detectedBanglaVariant: foundReg,
              suggestedFix: undefined,
              resolved: false,
              source: 'deterministic_lint',
              termId: `register:unattr_shift:${pIdx}`,
              findingSignature: `deterministic_lint::register::unattr_shift::p${pIdx}::${firstUnattributedReg.register}->${foundReg}`,
            });
          }
        }
      }
    }

    // 4D. Kinship checks (flattened cousin -> bare ভাই/বোন, cross-paragraph drift, unlocked ambiguity)
    for (const spec of AMBIGUOUS_KINSHIP_SPECS) {
      if (!spec.englishRe.test(eng)) continue;

      const isLockedInGlossary = glossary.some(
        (g) =>
          g.lockedByUser &&
          getSurfaceEnTerm(g.englishTerm).toLowerCase().includes(spec.englishKey)
      );
      const isLockedInRules = rules.some(
        (r) =>
          Boolean(r.lockedKinshipOrVocative?.trim()) &&
          spec.validBanglaForms.some((f) => r.lockedKinshipOrVocative!.includes(f))
      );

      // Special check: "cousin" rendered as bare ভাই / বোন without cousin qualifier
      if (spec.englishKey === 'cousin') {
        const bareSiblingRe =
          /(?:^|[^\u0980-\u09FF])(ভাই|বোন)(?:ই|ও|কে|য়ের|দের)?(?=$|[^\u0980-\u09FF])/gu;
        let sm: RegExpExecArray | null;
        let foundBare = false;
        while ((sm = bareSiblingRe.exec(bn)) !== null) {
          const idx = sm.index + (sm[0].length - sm[1].length);
          const before = bn.slice(Math.max(0, idx - 22), idx).trim();
          if (
            !/(?:চাচাতো|মামাতো|ফুফাতো|খালাতো|খুড়তুতো|পিসতুতো|মাসতুতো|জ্যাঠতুতো)$/u.test(
              before
            )
          ) {
            foundBare = true;
            issues.push({
              id: `kinship-flat-cousin-p${pIdx}`,
              severity: 'high',
              type: 'character_reference',
              paragraphIndex: pIdx,
              description: `[Kinship Error] Paragraph ${pIdx + 1} renders "cousin" as bare "${sm[1]}" (sibling) instead of a specific cousin relation (e.g., চাচাতো/মামাতো/খালাতো/ফুফাতো ${sm[1]}).`,
              englishExcerpt: makeExcerpt(eng, 140),
              banglaExcerpt: sm[1],
              suggestedFix: undefined,
              resolved: false,
              source: 'deterministic_lint',
              termId: 'kinship:flattened:cousin',
              findingSignature: `deterministic_lint::kinship::flattened::cousin::p${pIdx}`,
            });
            break;
          }
        }
        if (foundBare) continue;
      }

      const matchedForm = spec.validBanglaForms.find((f) => bn.includes(f));
      if (matchedForm) {
        const hist = kinshipHistory.get(spec.englishKey) ?? [];
        hist.push({ paragraphIndex: pIdx, form: matchedForm });
        kinshipHistory.set(spec.englishKey, hist);

        // If unlocked and owner has not decided the relation, flag for owner decision once per chapter
        if (!isLockedInGlossary && !isLockedInRules && hist.length === 1) {
          issues.push({
            id: `kinship-ambig-${spec.englishKey}-p${pIdx}`,
            severity: 'medium',
            type: 'character_reference',
            paragraphIndex: pIdx,
            description: `[Ambiguous Kinship — Owner Decision Needed] Paragraph ${pIdx + 1}: "${spec.englishKey}" was rendered as "${matchedForm}" without a locked glossary/register rule. Confirm or lock the exact relation for ${spec.label}.`,
            englishExcerpt: makeExcerpt(eng, 140),
            banglaExcerpt: matchedForm,
            suggestedFix: undefined,
            resolved: false,
            source: 'deterministic_lint',
            termId: `kinship:ambiguous:${spec.englishKey}`,
            findingSignature: `deterministic_lint::kinship::ambiguous::${spec.englishKey}::p${pIdx}`,
          });
        }
      }
    }
  }

  // 4E. Cross-paragraph kinship drift check (e.g., "uncle" -> চাচা in P1 and মামা in P4)
  for (const [engKey, occurrences] of kinshipHistory.entries()) {
    const distinctForms = Array.from(new Set(occurrences.map((o) => o.form)));
    if (distinctForms.length > 1) {
      const first = occurrences[0];
      const drifted = occurrences.find((o) => o.form !== first.form)!;
      issues.push({
        id: `kinship-drift-${engKey}-p${drifted.paragraphIndex}`,
        severity: 'high',
        type: 'character_reference',
        paragraphIndex: drifted.paragraphIndex,
        description: `[Kinship Drift] "${engKey}" was rendered as "${first.form}" in Paragraph ${first.paragraphIndex + 1} but drifted to "${drifted.form}" in Paragraph ${drifted.paragraphIndex + 1}. Lock the intended relation in the glossary.`,
        englishExcerpt: engKey,
        banglaExcerpt: drifted.form,
        expectedBangla: first.form,
        detectedBanglaVariant: drifted.form,
        suggestedFix: undefined,
        resolved: false,
        source: 'deterministic_lint',
        termId: `kinship:drift:${engKey}`,
        findingSignature: `deterministic_lint::kinship::drift::${engKey}::${first.form}->${drifted.form}::p${drifted.paragraphIndex}`,
      });
    }
  }

  return issues;
}

// ============================================================================
// Item 5 — Added Details, Heavy Lexical Traps, Flattened Tone & সাধু Mixing
// ============================================================================

const CONCRETE_COLOR_GUARDS: ReadonlyArray<{
  bnWord: string;
  enTriggerRe: RegExp;
  bnIdiomaticExclusions: string[];
}> = [
  {
    bnWord: 'সবুজ',
    enTriggerRe: /\b(?:green|greens|greenish|verdant|emerald|olive|jade|viridian|chlorophyll)\b/i,
    bnIdiomaticExclusions: ['সবুজ সংকেত', 'সবুজ সঙ্কেত'],
  },
  {
    bnWord: 'লাল',
    enTriggerRe: /\b(?:red|reddish|crimson|scarlet|vermilion|ruby|maroon|rosy|flushed|blush(?:ed|ing)?)\b/i,
    bnIdiomaticExclusions: ['লজ্জায় লাল', 'লাল চোখ', 'চোখ লাল', 'লাল বাতি'],
  },
  {
    bnWord: 'নীল',
    enTriggerRe: /\b(?:blue|bluish|azure|cobalt|indigo|navy|cyan|sapphire)\b/i,
    bnIdiomaticExclusions: ['নীলকণ্ঠ', 'নীলকন্ঠ', 'নীল আকাশ'],
  },
  {
    bnWord: 'হলুদ',
    enTriggerRe: /\b(?:yellow|yellowish|golden|amber|ochre|saffron|blond|blonde|turmeric)\b/i,
    bnIdiomaticExclusions: ['হলুদ সাংবাদিকতা'],
  },
  {
    bnWord: 'বেগুনি',
    enTriggerRe: /\b(?:purple|violet|lavender|plum|magenta|lilac|amethyst)\b/i,
    bnIdiomaticExclusions: [],
  },
  {
    bnWord: 'গোলাপি',
    enTriggerRe: /\b(?:pink|pinkish|rose|rosy|coral|salmon)\b/i,
    bnIdiomaticExclusions: [],
  },
];

const PURE_SADHU_FORMS_RE =
  /(?:^|[^\u0980-\u09FF])(করিয়া|হইয়া|যাইয়া|দেখিয়া|শুনিয়া|বলিয়া|থাকিয়া|আসিয়া|গিয়া|লইয়া|দিয়া|পাঠাইয়া|করিতেছে|হইতেছে|যাইতেছে|বলিল|কহিল|থাকিল|আসিল|চলিল|তাহার|তাহাকে|তাহাদের|উহার|যাহা|তাহা|ইহা)(?=$|[^\u0980-\u09FF])/gu;

/**
 * Checks a single paragraph for:
 * - Ungrounded concrete color additions (e.g., early `সবুজ` absent in English)
 * - Ungrounded parenthetical translator glosses
 * - Heavy/mismatched lexical traps (e.g., `মর্ষকামী` where English is not `masochist*`)
 * - Flattened `"Dear, dear!"` / `"Oh, dear!"` rendered literally (`প্রিয়, প্রিয়`)
 * - সাধু-চলিত mixing unless `allowSadhuBhasha` is true
 */
export function lintParagraphAddedDetailsAndTone(
  paragraph:
    | ParagraphPair
    | { index?: number; englishText: string; banglaText: string; missingTranslation?: boolean },
  options?: {
    allowSadhuBhasha?: boolean;
  }
): VerificationIssue[] {
  const pIdx = typeof paragraph.index === 'number' ? paragraph.index : 0;
  const eng = normEn(paragraph.englishText ?? '');
  const bn = normBn(paragraph.banglaText ?? '');
  if (!eng || !bn || paragraph.missingTranslation) return [];

  const issues: VerificationIssue[] = [];

  // 5A. Ungrounded concrete color addition (catches early "সবুজ" on an unspecified leaf!)
  for (const guard of CONCRETE_COLOR_GUARDS) {
    const colorRe = new RegExp(
      `(?:^|[^\\u0980-\\u09FF])(${escapeRegExp(guard.bnWord)})(?=$|[^\\u0980-\\u09FF])`,
      'u'
    );
    if (!colorRe.test(bn)) continue;
    if (guard.enTriggerRe.test(eng)) continue;
    if (guard.bnIdiomaticExclusions.some((ex) => bn.includes(ex))) continue;

    issues.push({
      id: `detail-added-color-${guard.bnWord}-p${pIdx}`,
      severity: 'high',
      type: 'added_info',
      paragraphIndex: pIdx,
      description: `[Added Detail] Paragraph ${pIdx + 1} adds color word "${guard.bnWord}" which is not present in the English source.`,
      englishExcerpt: makeExcerpt(eng, 160),
      banglaExcerpt: guard.bnWord,
      suggestedFix: undefined,
      resolved: false,
      source: 'deterministic_lint',
      termId: `detail:added_color:${guard.bnWord}`,
      findingSignature: `deterministic_lint::detail::added_color::${guard.bnWord}::p${pIdx}`,
    });
  }

  // 5B. Ungrounded parenthetical translator gloss
  const enHasParens = /\([^)]+\)/.test(eng);
  if (!enHasParens) {
    const bnParenRe = /\(([^()]*[\u0980-\u09FF]{2,}[^()]*)\)/u;
    const pm = bnParenRe.exec(bn);
    if (pm) {
      issues.push({
        id: `detail-added-paren-p${pIdx}`,
        severity: 'medium',
        type: 'added_info',
        paragraphIndex: pIdx,
        description: `[Added Translator Gloss] Paragraph ${pIdx + 1} inserts parenthetical note "(${pm[1].trim()})" that is not in the English source.`,
        englishExcerpt: makeExcerpt(eng, 140),
        banglaExcerpt: `(${pm[1].trim()})`,
        suggestedFix: undefined,
        resolved: false,
        source: 'deterministic_lint',
        termId: 'detail:added_parenthetical_gloss',
        findingSignature: `deterministic_lint::detail::added_parenthetical_gloss::p${pIdx}`,
      });
    }
  }

  // 5C. Heavy/wrong lexical trap: মর্ষকামী (masochistic) used for morbid/sick/unhealthy
  if (bn.includes('মর্ষকামী') && !/\bmasochis\w*/i.test(eng)) {
    issues.push({
      id: `tone-morshokami-p${pIdx}`,
      severity: 'high',
      type: 'changed_meaning',
      paragraphIndex: pIdx,
      description: `[Unnatural / Wrong Word Choice] Paragraph ${pIdx + 1} uses heavy word "মর্ষকামী" (masochistic), which is not in the English source. Prefer simple চলিত Bangla such as "অসুস্থ" (e.g., "অসুস্থ খেয়াল").`,
      englishExcerpt: makeExcerpt(eng, 160),
      banglaExcerpt: 'মর্ষকামী',
      expectedBangla: 'অসুস্থ',
      detectedBanglaVariant: 'মর্ষকামী',
      suggestedFix: undefined,
      resolved: false,
      source: 'deterministic_lint',
      termId: 'tone:heavy_word:মর্ষকামী',
      findingSignature: `deterministic_lint::tone::heavy_word::মর্ষকামী::p${pIdx}`,
    });
  }

  // 5D. Flattened "Dear, dear!" / "Oh, dear!" rendered literally ("প্রিয়, প্রিয়")
  const dearMatch = /\b(?:dear,\s*dear|oh,?\s*dear)\s*[!?.]?/i.exec(eng);
  if (dearMatch) {
    const stiffDear = /(প্রিয়[,\s]+প্রিয়|প্রিয়[,\s]+প্রিয়|হায়\s+প্রিয়|হায়\s+প্রিয়|ওহে\s+প্রিয়|ওহে\s+প্রিয়)/u.exec(bn);
    if (stiffDear) {
      issues.push({
        id: `tone-dear-dear-p${pIdx}`,
        severity: 'medium',
        type: 'emotional_intent',
        paragraphIndex: pIdx,
        description: `[Flattened Tone] Paragraph ${pIdx + 1} translates "${dearMatch[0].trim()}" stiffly as "${stiffDear[1]}". Use natural warm spoken Bangla such as "আহা রে, সোনা!" or "আহা রে!".`,
        englishExcerpt: dearMatch[0].trim(),
        banglaExcerpt: stiffDear[1],
        expectedBangla: 'আহা রে, সোনা!',
        detectedBanglaVariant: stiffDear[1],
        suggestedFix: undefined,
        resolved: false,
        source: 'deterministic_lint',
        termId: 'tone:flattened_dear_dear',
        findingSignature: `deterministic_lint::tone::flattened_dear_dear::p${pIdx}`,
      });
    }
  }

  // 5E. সাধু-চলিত mixing unless project tone allows সাধু
  if (!options?.allowSadhuBhasha) {
    PURE_SADHU_FORMS_RE.lastIndex = 0;
    const foundSadhu: string[] = [];
    let sm: RegExpExecArray | null;
    while ((sm = PURE_SADHU_FORMS_RE.exec(bn)) !== null) {
      if (!foundSadhu.includes(sm[1])) {
        foundSadhu.push(sm[1]);
      }
    }
    if (foundSadhu.length > 0) {
      issues.push({
        id: `tone-sadhu-mix-p${pIdx}`,
        severity: 'medium',
        type: 'emotional_intent',
        paragraphIndex: pIdx,
        description: `[সাধু-চলিত Mixing] Paragraph ${pIdx + 1} mixes সাধু form(s) (${foundSadhu.slice(0, 4).join(', ')}) into চলিত Bangla prose.`,
        englishExcerpt: makeExcerpt(eng, 140),
        banglaExcerpt: foundSadhu.slice(0, 4).join(', '),
        suggestedFix: undefined,
        resolved: false,
        source: 'deterministic_lint',
        termId: 'tone:sadhu_mixing',
        findingSignature: `deterministic_lint::tone::sadhu_mixing::p${pIdx}`,
      });
    }
  }

  return issues;
}

// ============================================================================
// Item 6 — Constrained Naturalness Rewrite Fidelity Gate
// ============================================================================

export function isSadhuAllowedByContext(
  styleProfile?: StyleProfile | null,
  storyContext?: StoryContextProfile | null
): boolean {
  const combined = `${styleProfile?.languageRegister ?? ''} ${styleProfile?.banglaAdaptationStrategy ?? ''} ${storyContext?.literaryTone ?? ''}`;
  return /সাধু|sadhu/i.test(combined);
}

export interface NaturalnessGateResult {
  accepted: boolean;
  winningBangla: string;
  conflict?: NaturalnessFidelityConflict;
}

/**
 * Re-runs deterministic Items 1–5 on both the faithful draft and the Stage 4 naturalness rewrite.
 * If the naturalness rewrite introduces ANY new fidelity violation (glossary/name drift,
 * dropped sentence/dialogue/duplication, odds/number/digit error, pronoun/register/kinship shift,
 * added detail/color/gloss, `মর্ষকামী` trap, flattened `"Dear, dear!"`, or সাধু mixing),
 * the fidelity draft WINS and a structured conflict record is returned for owner visibility.
 */
export function evaluateNaturalnessRewriteFidelityGate(params: {
  paragraphIndex: number;
  englishParagraph: string;
  draftBanglaParagraph: string;
  rewrittenBanglaParagraph: string;
  precedingEnglishParagraphs?: ReadonlyArray<string>;
  precedingBanglaParagraphs?: ReadonlyArray<string>;
  glossary?: ReadonlyArray<TerminologyMemoryItem>;
  characters?: ReadonlyArray<CharacterMemoryItem>;
  directedAddressRules?: ReadonlyArray<DirectedAddressRule>;
  storyContext?: StoryContextProfile | null;
  styleProfile?: StyleProfile | null;
  /** Optional callback to reuse `lintParagraphTerminology` from `terminology.ts` */
  runTerminologyLint?: (
    pair: ParagraphPair,
    effectiveGlossary: TerminologyMemoryItem[]
  ) => VerificationIssue[];
}): NaturalnessGateResult {
  const pIdx = params.paragraphIndex;
  const eng = (params.englishParagraph ?? '').trim();
  const draft = (params.draftBanglaParagraph ?? '').trim();
  const rewritten = (params.rewrittenBanglaParagraph ?? '').trim();

  if (!draft || !rewritten || normBn(draft) === normBn(rewritten)) {
    return { accepted: true, winningBangla: rewritten || draft };
  }

  const effectiveGlossary = buildEffectiveGlossaryWithCharacters(
    params.glossary ?? [],
    params.characters ?? []
  );
  const allowSadhuBhasha = isSadhuAllowedByContext(
    params.styleProfile,
    params.storyContext
  );

  const prevEn = params.precedingEnglishParagraphs ?? [];
  const prevBn = params.precedingBanglaParagraphs ?? [];
  const precedingPairs: ParagraphPair[] = prevBn.map((b, idx) => ({
    index: idx,
    englishText: prevEn[idx] ?? '',
    banglaText: b,
  }));

  const draftPair: ParagraphPair = {
    index: pIdx,
    englishText: eng,
    banglaText: draft,
  };
  const rewrittenPair: ParagraphPair = {
    index: pIdx,
    englishText: eng,
    banglaText: rewritten,
  };

  const evalAllChecks = (pair: ParagraphPair) => {
    const covRes = lintChapterCoverage(
      [...precedingPairs.map((pp, idx) => ({ ...pp, index: idx })), { ...pair, index: precedingPairs.length }],
      { glossary: effectiveGlossary }
    );
    const covForTarget = covRes.findings.filter(
      (f) => f.paragraphIndex === precedingPairs.length
    );
    const oddsDigits = lintParagraphOddsDatesAndDigits(pair, effectiveGlossary);
    const regKinship = lintChapterRegisterAndKinship(
      [...precedingPairs.map((pp, idx) => ({ ...pp, index: idx })), { ...pair, index: precedingPairs.length }],
      {
        characters: params.characters,
        storyContext: params.storyContext,
        directedAddressRules: params.directedAddressRules,
        glossary: effectiveGlossary,
      }
    ).filter((iss) => iss.paragraphIndex === precedingPairs.length);
    const addedTone = lintParagraphAddedDetailsAndTone(pair, {
      allowSadhuBhasha,
    });
    const termIssues = params.runTerminologyLint
      ? params.runTerminologyLint(pair, effectiveGlossary)
      : [];

    // Check locked glossary names directly as a safeguard when callback is omitted
    const lockedNameMissing: string[] = [];
    if (!params.runTerminologyLint) {
      for (const item of effectiveGlossary) {
        if (!item.lockedByUser) continue;
        const surf = getSurfaceEnTerm(item.englishTerm);
        if (!surf) continue;
        if (!new RegExp(`\\b${escapeRegExp(surf)}\\b`, 'i').test(eng)) continue;
        const allowed = [item.banglaTranslation, ...(item.acceptedAlternatives ?? [])]
          .map((x) => normBn(x))
          .filter(Boolean);
        if (allowed.length > 0 && !allowed.some((a) => normBn(pair.banglaText).includes(a))) {
          lockedNameMissing.push(item.englishTerm);
        }
      }
    }

    return {
      coverage: covForTarget.length,
      oddsDigits: oddsDigits.length,
      registerKinshipHigh: regKinship.filter((i) => i.severity === 'high').length,
      addedDetailsTone: addedTone.length,
      glossaryHigh:
        termIssues.filter((i) => i.severity === 'high').length +
        lockedNameMissing.length,
      details: [
        ...covForTarget.map((c) => `coverage:${c.code}`),
        ...oddsDigits.map((o) => `numbers_odds:${o.kind}`),
        ...regKinship.filter((i) => i.severity === 'high').map((r) => r.termId ?? 'register'),
        ...addedTone.map((a) => a.termId ?? a.type),
        ...termIssues.filter((i) => i.severity === 'high').map((t) => t.termId ?? 'glossary'),
        ...lockedNameMissing.map((n) => `glossary:${n}`),
      ],
    };
  };

  const draftEval = evalAllChecks(draftPair);
  const rewriteEval = evalAllChecks(rewrittenPair);

  const violatedCategories: string[] = [];
  if (rewriteEval.glossaryHigh > draftEval.glossaryHigh) {
    violatedCategories.push('Locked Glossary');
  }
  if (rewriteEval.coverage > draftEval.coverage) {
    violatedCategories.push('Coverage');
  }
  if (rewriteEval.oddsDigits > draftEval.oddsDigits) {
    violatedCategories.push('Numbers / Odds / Digits');
  }
  if (rewriteEval.registerKinshipHigh > draftEval.registerKinshipHigh) {
    violatedCategories.push('Pronoun / Register / Kinship');
  }
  if (rewriteEval.addedDetailsTone > draftEval.addedDetailsTone) {
    violatedCategories.push('Added Detail / Tone');
  }

  if (violatedCategories.length > 0) {
    const newDetails = rewriteEval.details.filter(
      (d) => !draftEval.details.includes(d)
    );
    const reason = `Naturalness rewrite broke fidelity (${violatedCategories.join(', ')}${newDetails.length > 0 ? `: ${newDetails.slice(0, 3).join('; ')}` : ''}); faithful draft retained.`;
    return {
      accepted: false,
      winningBangla: draft,
      conflict: {
        paragraphIndex: pIdx,
        reason,
        categories: violatedCategories,
        englishExcerpt: makeExcerpt(eng, 160),
        draftBangla: draft,
        rejectedRewriteBangla: rewritten,
        resolution: 'fidelity_draft_retained',
      },
    };
  }

  return {
    accepted: true,
    winningBangla: rewritten,
  };
}
