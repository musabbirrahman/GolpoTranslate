export interface StyleProfile {
  overallVoice: string;
  sentenceStructure: string;
  vocabularyComplexity: string;
  narrativePerspective: string;
  dialogueStyle: string;
  emotionalIntensity: string;
  descriptiveTechniques: string;
  metaphorsAndImagery: string;
  literaryCharacteristics: string;
  languageRegister: string;
  banglaAdaptationStrategy: string;
  customNotes: string;
}

export type BanglaSecondPersonRegister = 'আপনি' | 'তুমি' | 'তুই';

export type BanglaThirdPersonRegister = 'তিনি/তাঁর' | 'সে/তার';

export type DirectedRegisterAuthorityLevel = 'A' | 'B' | 'C' | 'D' | 'E';

export type AttributionSource = 'textual' | 'ledger' | 'continuity';

export type DirectedPairingGrade =
  | 'exact'
  | 'corroborated'
  | 'uncorroborated'
  | 'contradicted';

export interface DirectedAddressRule {
  speaker: string;
  addressee: string;
  defaultRegister: BanglaSecondPersonRegister;
  imperativeVerbTier: 'apni' | 'tumi' | 'tui';
  grammaticalNumber?: 'singular' | 'plural';
  lockedByUser?: boolean;
  lockedKinshipOrVocative?: string;
  forbiddenVocativeSubstitutions?: string[];
  allowedShiftCondition?: string;
  authorityLevel?: DirectedRegisterAuthorityLevel;
  provenance?: number[];
}

export interface NaturalnessFidelityConflict {
  paragraphIndex: number;
  reason: string;
  categories: string[];
  englishExcerpt: string;
  draftBangla: string;
  rejectedRewriteBangla: string;
  resolution: 'fidelity_draft_retained';
}

export interface StoryContextProfile {
  summary: string;
  narrativeTimeline: string;
  importantEvents: string[];
  emotionalContext: string;
  literaryTone: string;
  locations: Array<{
    name: string;
    banglaName: string;
    description: string;
  }>;
  stage1ContractVersion?: string;
  directedAddressRules?: DirectedAddressRule[];
}

export interface CharacterMemoryItem {
  id: string;
  englishName: string;
  banglaName: string;
  relationships: string;
  pronouns: string;
  personality: string;
  speakingStyle: string;
  notes: string;
}

export type TerminologyCategory =
  | 'name'
  | 'place'
  | 'title'
  | 'object'
  | 'nautical'
  | 'cultural'
  | 'fantasy'
  | 'expression';

export type TerminologySource =
  | 'stage1_ai'
  | 'chunk_ai'
  | 'user'
  | 'location_sync';

export interface TerminologyMemoryItem {
  id: string;
  englishTerm: string;
  banglaTranslation: string;
  explanatoryMeaning?: string;
  acceptedAlternatives?: string[];
  avoidTranslations?: string[];
  category: TerminologyCategory;
  contextMeaning?: string;
  notes: string;
  caseSensitive?: boolean;
  isContextSensitive?: boolean;
  banglaStem?: string;
  allowInflections?: boolean;
  source?: TerminologySource;
  lockedByUser?: boolean;
}

export type TerminologyFindingClassification =
  | 'definite_violation'
  | 'contextual_review';

export type TerminologyFindingReason =
  | 'avoid_term_used'
  | 'locked_term_missing'
  | 'unapproved_variant_used'
  | 'cross_paragraph_drift'
  | 'missing_expected_term'
  | 'contextual_review_needed';

export interface TerminologyLintFinding {
  id: string;
  termId: string;
  englishTerm: string;
  expectedBangla: string;
  acceptedAlternatives: string[];
  avoidTranslations: string[];
  paragraphIndex: number;
  displayParagraphNumber: number;
  severity: 'high' | 'medium' | 'low';
  classification: TerminologyFindingClassification;
  reason: TerminologyFindingReason;
  matchedEnglishText: string;
  detectedBanglaVariant?: string;
  englishExcerpt: string;
  banglaExcerpt: string;
  description: string;
  /**
   * Optional full-paragraph Bangla replacement. Always undefined for deterministic
   * terminology lint findings so they never overwrite a paragraph with an English instruction.
   */
  suggestedFix?: string;
  /**
   * Human-readable remediation guidance for resolving the terminology finding.
   */
  editorialGuidance?: string;
  lockedByUser: boolean;
  isContextSensitive: boolean;
  category: TerminologyCategory;
  contextMeaning?: string;
}

export interface Stage1CoverageMetadata {
  totalChars: number;
  analyzedChars: number;
  totalWindows: number;
  successfulWindows: number;
  failedWindowIndices: number[];
  skippedWindowIndices: number[];
  isComplete: boolean;
  isPartial: boolean;
  warningMessage?: string;
}

export interface TranslationStyleControls {
  preserveAuthorStyle: boolean;
  naturalness: 'balanced' | 'highly_natural';
  literaryExpression: 'subtle' | 'rich';
  languageComplexity: 'simple' | 'moderate' | 'advanced';
  dialogueStyle: 'faithful' | 'more_conversational';
  translationApproach: 'faithful_literary' | 'expressive_adaptation';
}

export type ParagraphRefinementAction =
  | 'more_natural'
  | 'improve_literary'
  | 'conversational_dialogue'
  | 'simpler_language'
  | 'more_expressive'
  | 'match_author_style'
  | 'issue_guided_repair';

export interface ParagraphRepairIssueInput {
  id?: string;
  type: VerificationIssueType;
  severity: 'high' | 'medium' | 'low';
  paragraphIndex?: number;
  description: string;
  englishExcerpt?: string;
  banglaExcerpt?: string;
  expectedBangla?: string;
  detectedBanglaVariant?: string;
  source?: 'ai_stage5' | 'deterministic_lint';
  lintReason?: TerminologyFindingReason;
}

export interface ParagraphPair {
  index: number;
  englishText: string;
  banglaText: string;
  previousBanglaText?: string;
  lastRefinementAction?: ParagraphRefinementAction | 'stage_4_editorial' | 'manual_edit';
  refinementRationale?: string;
  sceneBreakAfter?: boolean;
  sceneBreakMarker?: string;
  missingTranslation?: boolean;
}

export interface EditorialChange {
  paragraphIndex: number;
  aspect: string;
  beforeSnippet: string;
  afterSnippet: string;
  rationale: string;
}

export type VerificationIssueType =
  | 'missing_content'
  | 'omitted_dialogue'
  | 'added_info'
  | 'changed_meaning'
  | 'character_reference'
  | 'terminology'
  | 'emotional_intent'
  | 'chronology';

export interface VerificationIssue {
  id: string;
  severity: 'high' | 'medium' | 'low';
  type: VerificationIssueType;
  paragraphIndex?: number;
  description: string;
  englishExcerpt?: string;
  banglaExcerpt?: string;
  suggestedFix?: string;
  resolved: boolean;
  /**
   * Optional Phase 2B provenance and deterministic reconciliation metadata.
   * Keeps AI-generated literary QA issues strictly separate from deterministic terminology findings.
   */
  source?: 'ai_stage5' | 'deterministic_lint';
  termId?: string;
  lintReason?: TerminologyFindingReason;
  expectedBangla?: string;
  detectedBanglaVariant?: string;
  paragraphContentFingerprint?: string;
  findingSignature?: string;
  pairing?: DirectedPairingGrade;
  authorityLevel?: DirectedRegisterAuthorityLevel;
  provenance?: number[];
}

export interface VerificationReport {
  overallScore: number;
  fidelitySummary: string;
  isComplete: boolean;
  issues: VerificationIssue[];
  checkedAt: string;
}

export type ChapterStatus = 'pending' | 'in_progress' | 'needs_review' | 'completed';

export interface StageCompletionState {
  understanding: boolean;
  voiceAnalysis: boolean;
  translation: boolean;
  editing: boolean;
  verification: boolean;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  originalText: string;
  translatedText: string;
  draftTranslatedText?: string;
  paragraphs: ParagraphPair[];
  status: ChapterStatus;
  currentStage: 0 | 1 | 2 | 3 | 4 | 5;
  stageCompleted: StageCompletionState;
  editorialNotes: string[];
  editorialChanges: EditorialChange[];
  naturalnessConflicts?: NaturalnessFidelityConflict[];
  verificationReport: VerificationReport | null;
  stage1Coverage?: Stage1CoverageMetadata;
  chunkCount: number;
  completedChunks: number;
  updatedAt: string;
}

export interface TranslationProject {
  id: string;
  title: string;
  authorName: string;
  genre: string;
  sourceLanguage: 'English';
  targetLanguage: 'Bangla (বাংলা)';
  createdAt: string;
  updatedAt: string;
  styleProfile: StyleProfile | null;
  storyContext: StoryContextProfile | null;
  characterMemory: CharacterMemoryItem[];
  terminologyMemory: TerminologyMemoryItem[];
  directedAddressRules?: DirectedAddressRule[];
  styleControls: TranslationStyleControls;
  chapters: Chapter[];
}

export type HistoryActionType =
  | 'stage_1_understanding'
  | 'stage_2_voice'
  | 'stage_3_translation'
  | 'stage_4_editing'
  | 'stage_5_verification'
  | 'paragraph_refinement'
  | 'manual_save';

export interface TranslationHistoryEntry {
  id: string;
  projectId: string;
  projectTitle: string;
  chapterId: string;
  chapterTitle: string;
  actionType: HistoryActionType;
  summary: string;
  timestamp: string;
  paragraphIndex?: number;
  previousText?: string;
  newText?: string;
}

export interface AppSettings {
  defaultStyleControls: TranslationStyleControls;
  maxWordsPerChunk: number;
  autoSave: boolean;
  banglaFontSize: number;
  englishFontSize: number;
  lineSpacing: 'comfortable' | 'relaxed' | 'spacious';
}

export const DEFAULT_STYLE_CONTROLS: TranslationStyleControls = {
  preserveAuthorStyle: true,
  naturalness: 'highly_natural',
  literaryExpression: 'rich',
  languageComplexity: 'moderate',
  dialogueStyle: 'more_conversational',
  translationApproach: 'faithful_literary',
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  defaultStyleControls: DEFAULT_STYLE_CONTROLS,
  maxWordsPerChunk: 500,
  autoSave: true,
  banglaFontSize: 18,
  englishFontSize: 16,
  lineSpacing: 'relaxed',
};
