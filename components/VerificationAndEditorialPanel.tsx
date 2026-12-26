'use client';

import React from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Feather,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  EditorialChange,
  NaturalnessFidelityConflict,
  VerificationIssue,
  VerificationReport,
} from '@/lib/types';
import { isCoverageHardIssue, isNumericalDeterministicIssue } from '@/lib/terminology';

interface VerificationAndEditorialPanelProps {
  editorialNotes: string[];
  editorialChanges: EditorialChange[];
  naturalnessConflicts?: NaturalnessFidelityConflict[];
  verificationReport: VerificationReport | null;
  isVerificationComplete?: boolean;
  isAnyStageRunning?: boolean;
  isRunningStage4: boolean;
  isRunningStage5: boolean;
  refiningParagraphIndex?: number | null;
  onRunStage4: () => void;
  onRunStage5: () => void;
  onApplySuggestedFix: (issue: VerificationIssue) => void;
  onRepairParagraphWithIssue?: (issue: VerificationIssue) => void;
  onMarkIssueResolved: (issueId: string) => void;
}

const BANGLA_SCRIPT_RE = /[\u0980-\u09FF]/;

function getIssueCategoryBadgeLabel(issue: VerificationIssue): string {
  if (isCoverageHardIssue(issue)) {
    return 'Coverage Flag';
  }
  if (isNumericalDeterministicIssue(issue) || issue.termId?.startsWith('numerical:')) {
    return 'Numerical Fact Check';
  }
  if (issue.source === 'deterministic_lint' && issue.type === 'terminology') {
    return 'Glossary Rule Check';
  }
  if (
    issue.source === 'deterministic_lint' &&
    (issue.termId?.startsWith('register:') ||
      issue.termId?.startsWith('kinship:') ||
      issue.type === 'character_reference')
  ) {
    return 'Register & Kinship';
  }
  if (
    issue.source === 'deterministic_lint' &&
    (issue.termId?.startsWith('detail:') || issue.termId?.startsWith('tone:'))
  ) {
    return 'Added Detail / Tone';
  }
  return issue.source === 'deterministic_lint' ? 'Rule Check' : 'Literary QA';
}

function isHardReliabilityFlag(issue: VerificationIssue): boolean {
  if (issue.resolved) return false;
  if (isCoverageHardIssue(issue)) return true;
  if (issue.severity === 'high' && issue.source === 'deterministic_lint') return true;
  return issue.severity === 'high';
}

export default function VerificationAndEditorialPanel({
  editorialNotes,
  editorialChanges,
  naturalnessConflicts = [],
  verificationReport,
  isVerificationComplete = false,
  isAnyStageRunning = false,
  isRunningStage4,
  isRunningStage5,
  refiningParagraphIndex = null,
  onRunStage4,
  onRunStage5,
  onApplySuggestedFix,
  onRepairParagraphWithIssue,
  onMarkIssueResolved,
}: VerificationAndEditorialPanelProps) {
  const isPartialSummary = Boolean(
    verificationReport?.fidelitySummary &&
      /^\[Partial Verification/i.test(verificationReport.fidelitySummary)
  );
  const isDeterministicOnly = Boolean(
    verificationReport?.fidelitySummary &&
      /^Deterministic terminology check/i.test(verificationReport.fidelitySummary)
  );
  const unresolvedIssues =
    verificationReport?.issues.filter((i) => !i.resolved) ?? [];
  const hardReliabilityFlags =
    verificationReport?.issues.filter((i) => isHardReliabilityFlag(i)) ?? [];
  const unresolvedCoverageFlags = unresolvedIssues.filter((i) =>
    isCoverageHardIssue(i)
  );
  const secondaryIssues =
    verificationReport?.issues.filter((i) => !isHardReliabilityFlag(i)) ?? [];
  const unresolvedHighCount = unresolvedIssues.filter(
    (i) => i.severity === 'high'
  ).length;
  const unresolvedMediumCount = unresolvedIssues.filter(
    (i) => i.severity === 'medium'
  ).length;
  const hasUnresolvedHigh = unresolvedHighCount > 0;
  const hasUnresolvedMedium = unresolvedMediumCount > 0;
  const hasUnresolvedCoverage = unresolvedCoverageFlags.length > 0;

  // Whether the Stage 5 AI audit covered all current chapter paragraphs
  const isAuditCoverageComplete = Boolean(
    verificationReport &&
      isVerificationComplete &&
      !isPartialSummary &&
      !isDeterministicOnly
  );

  // Whether the chapter is both fully audited AND free of unresolved high/medium review items
  const isEditorialPass = Boolean(
    isAuditCoverageComplete &&
      verificationReport?.isComplete &&
      !hasUnresolvedHigh &&
      !hasUnresolvedMedium
  );

  const stage5Disabled = isAnyStageRunning || isRunningStage4 || isRunningStage5;
  const stage4Disabled = isAnyStageRunning || isRunningStage4 || isRunningStage5;

  let coverageStatusLabel = 'Partial / Outdated Verification · Re-run Stage 5';
  let coverageStatusColor = 'text-[#D97706]';
  let editorialStatusLabel = 'Audit Incomplete · Stage 5 Required';
  let editorialStatusColor = 'text-[#D97706]';

  if (isDeterministicOnly) {
    coverageStatusLabel = 'Terminology Pre-Check Only · Stage 5 Not Run';
    coverageStatusColor = 'text-[#D97706]';
    editorialStatusLabel =
      unresolvedIssues.length > 0
        ? `${unresolvedIssues.length} Pre-Check Discrepanc${unresolvedIssues.length === 1 ? 'y' : 'ies'} · Stage 5 Required`
        : 'Stage 5 Audit Not Yet Run';
  } else if (isAuditCoverageComplete) {
    if (isEditorialPass) {
      coverageStatusLabel = 'Full Chapter Verified';
      coverageStatusColor = 'text-[#16A34A]';
      editorialStatusLabel =
        unresolvedIssues.length > 0
          ? `Editorial Pass (${unresolvedIssues.length} Minor Stylistic Note${unresolvedIssues.length === 1 ? '' : 's'})`
          : 'Editorial Pass · Ready';
      editorialStatusColor = 'text-[#16A34A]';
    } else {
      coverageStatusLabel = 'Full Chapter Audited · Review Needed';
      coverageStatusColor = 'text-[#D97706]';
      editorialStatusLabel = hasUnresolvedHigh
        ? `${unresolvedHighCount} High-Priority Discrepanc${unresolvedHighCount === 1 ? 'y' : 'ies'} Require Review`
        : hasUnresolvedMedium
          ? `${unresolvedMediumCount} Editorial Discrepanc${unresolvedMediumCount === 1 ? 'y' : 'ies'} Require Review`
          : 'Editorial Review Needed';
      editorialStatusColor = 'text-[#D97706]';
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Stage 5 Accuracy Verification (7 Cols) */}
      <div className="lg:col-span-7 bg-white border border-[#E5E0D8] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D8] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#9A3412]" />
              <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                Stage 5 · Accuracy & Fidelity Verification
              </h3>
            </div>
            <p className="text-xs text-[#57534E] mt-0.5">
              Audits English source against Bangla output for missing sentences, omitted dialogue, changed meaning, or character discrepancies
            </p>
          </div>

          <button
            type="button"
            onClick={onRunStage5}
            disabled={stage5Disabled}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#9A3412] rounded-lg hover:bg-[#7C2D12] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {isRunningStage5 ? 'Running Accuracy Audit...' : 'Run Accuracy Verification (Stage 5)'}
            </span>
          </button>
        </div>

        {verificationReport ? (
          <div className="space-y-5">
            {/* Hard Reliability Flags MUST appear BEFORE the Audit Score card */}
            {hardReliabilityFlags.length > 0 && (
              <div className="space-y-3 p-4 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/40">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#991B1B]">
                    <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
                    <span>
                      Hard Reliability Flags — Verify First ({hardReliabilityFlags.length})
                    </span>
                  </div>
                  {hasUnresolvedCoverage && (
                    <span className="text-[11px] font-semibold text-[#991B1B] bg-white px-2 py-0.5 rounded border border-[#DC2626]/30">
                      {unresolvedCoverageFlags.length} Coverage Flag
                      {unresolvedCoverageFlags.length === 1 ? '' : 's'} · Score Capped
                    </span>
                  )}
                </div>

                {hardReliabilityFlags.map((issue) => {
                  const hasValidParagraphIndex =
                    typeof issue.paragraphIndex === 'number' &&
                    Number.isFinite(issue.paragraphIndex) &&
                    Number.isInteger(issue.paragraphIndex) &&
                    issue.paragraphIndex >= 0;
                  const canApplyFix =
                    hasValidParagraphIndex &&
                    issue.source !== 'deterministic_lint' &&
                    typeof issue.suggestedFix === 'string' &&
                    issue.suggestedFix.trim().length > 0 &&
                    BANGLA_SCRIPT_RE.test(issue.suggestedFix);
                  const isRefiningThisParagraph =
                    hasValidParagraphIndex &&
                    refiningParagraphIndex === issue.paragraphIndex;

                  return (
                    <div
                      key={issue.id}
                      className="p-3.5 rounded-lg bg-white border border-[#DC2626]/30 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-[#FEE2E2] text-[#991B1B]">
                            {getIssueCategoryBadgeLabel(issue)}
                          </span>
                          <span className="font-semibold text-[#1C1917] font-mono-num">
                            {hasValidParagraphIndex
                              ? `Paragraph ${issue.paragraphIndex! + 1}`
                              : 'Chapter-Wide'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#57534E] capitalize">
                            {issue.type.replace(/_/g, ' ')}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {hasValidParagraphIndex && onRepairParagraphWithIssue && (
                            <button
                              type="button"
                              disabled={stage5Disabled || isRefiningThisParagraph}
                              onClick={() => onRepairParagraphWithIssue(issue)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-white bg-[#9A3412] rounded-md hover:bg-[#7C2D12] disabled:opacity-60 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>
                                {isRefiningThisParagraph
                                  ? 'Repairing...'
                                  : 'Repair Paragraph'}
                              </span>
                            </button>
                          )}
                          {canApplyFix && (
                            <button
                              type="button"
                              onClick={() => onApplySuggestedFix(issue)}
                              className="px-2.5 py-1 text-xs font-semibold text-[#9A3412] bg-[#FAF8F5] border border-[#9A3412]/40 rounded-md hover:bg-[#F3EFEA] cursor-pointer"
                            >
                              Apply Suggested Fix
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onMarkIssueResolved(issue.id)}
                            className="px-2.5 py-1 text-xs font-medium text-[#57534E] bg-[#F3EFEA] rounded-md hover:text-[#1C1917] cursor-pointer"
                          >
                            Dismiss / Resolved
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-[#1C1917]">{issue.description}</p>

                      {(issue.englishExcerpt || issue.banglaExcerpt) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-2 bg-[#FAF8F5] border border-[#E5E0D8] rounded text-xs">
                          {issue.englishExcerpt && (
                            <div>
                              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#78716C] block mb-0.5">
                                Source English
                              </span>
                              <span className="text-[#1C1917]">{issue.englishExcerpt}</span>
                            </div>
                          )}
                          {issue.banglaExcerpt && (
                            <div>
                              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#78716C] block mb-0.5">
                                Flagged Bangla
                              </span>
                              <span className="font-bangla text-[#1C1917]">
                                {issue.banglaExcerpt}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {canApplyFix && (
                        <div className="p-2.5 bg-[#FAF8F5] border border-[#E5E0D8] rounded">
                          <div className="text-[11px] text-[#78716C] mb-1">
                            Suggested Bangla Paragraph Revision:
                          </div>
                          <p className="font-bangla text-sm text-[#1C1917]">
                            {issue.suggestedFix}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Audit Score Summary Banner (ALWAYS shown AFTER hard flags) */}
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1C1917]">
                  <span>Verification Coverage</span>
                  <span aria-hidden="true">·</span>
                  <span className={coverageStatusColor}>{coverageStatusLabel}</span>
                  {hasUnresolvedCoverage && (
                    <span className="px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[10px] font-semibold text-[#991B1B]">
                      {unresolvedCoverageFlags.length} Coverage Flag
                      {unresolvedCoverageFlags.length === 1 ? '' : 's'} Active
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#57534E]">
                  <span>Editorial Review Status</span>
                  <span aria-hidden="true">·</span>
                  <span className={editorialStatusColor}>{editorialStatusLabel}</span>
                </div>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  {verificationReport.fidelitySummary}
                </p>
              </div>

              <div className="text-right shrink-0">
                {isDeterministicOnly ? (
                  <>
                    <div className="text-[11px] text-[#78716C]">
                      Stage 5 Fidelity Score
                    </div>
                    <div className="text-sm font-semibold text-[#78716C] mt-1">
                      Not Yet Audited
                    </div>
                  </>
                ) : isAuditCoverageComplete ? (
                  <>
                    <div className="text-[11px] text-[#78716C]">Fidelity Score</div>
                    <div
                      className={`font-display text-3xl font-semibold font-mono-num ${
                        hasUnresolvedCoverage ? 'text-[#DC2626]' : 'text-[#1C1917]'
                      }`}
                    >
                      {verificationReport.overallScore}%
                    </div>
                    {hasUnresolvedCoverage && (
                      <div className="text-[10px] text-[#991B1B] font-medium">
                        Capped — resolve coverage flags above first
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="text-[11px] text-[#78716C]">
                      Last Partial / Prior Score (Outdated)
                    </div>
                    <div className="font-display text-2xl font-semibold text-[#78716C] font-mono-num">
                      {verificationReport.overallScore}%
                    </div>
                    <div className="text-[10px] text-[#9A3412] font-medium">
                      {hasUnresolvedCoverage
                        ? 'Capped — resolve coverage flags above first'
                        : 'Re-run Stage 5 for current chapter score'}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Secondary / Resolved Issues List */}
            {verificationReport.issues.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-center space-y-2">
                <CheckCircle2 className="w-6 h-6 text-[#16A34A] mx-auto" />
                <div className="text-sm font-semibold text-[#1C1917]">
                  Zero Discrepancies Detected
                </div>
                <p className="text-xs text-[#57534E]">
                  No missing sentences, omitted dialogues, or altered character meanings were found.
                </p>
              </div>
            ) : secondaryIssues.length > 0 ? (
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#1C1917]">
                  Additional Review &amp; Resolved Items ({secondaryIssues.length})
                </div>
                {secondaryIssues.map((issue) => {
                  const hasValidParagraphIndex =
                    typeof issue.paragraphIndex === 'number' &&
                    Number.isFinite(issue.paragraphIndex) &&
                    Number.isInteger(issue.paragraphIndex) &&
                    issue.paragraphIndex >= 0;

                  const canApplyFix =
                    hasValidParagraphIndex &&
                    issue.source !== 'deterministic_lint' &&
                    typeof issue.suggestedFix === 'string' &&
                    issue.suggestedFix.trim().length > 0 &&
                    BANGLA_SCRIPT_RE.test(issue.suggestedFix);

                  const isNumericalCheck = isNumericalDeterministicIssue(issue);
                  const isRefiningThisParagraph =
                    hasValidParagraphIndex &&
                    refiningParagraphIndex === issue.paragraphIndex;

                  return (
                    <div
                      key={issue.id}
                      className={`p-4 rounded-xl border space-y-3 ${
                        issue.resolved
                          ? 'bg-[#FAF8F5] border-[#E5E0D8] opacity-70'
                          : 'bg-white border-[#D97706]/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                          <span className="font-semibold text-[#1C1917] capitalize">
                            {issue.type.replace(/_/g, ' ')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#57534E] font-mono-num">
                            {hasValidParagraphIndex
                              ? `Paragraph ${issue.paragraphIndex! + 1}`
                              : 'Chapter-Wide Issue'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#9A3412] uppercase text-[11px] font-semibold">
                            {issue.severity} severity
                          </span>
                          {issue.source === 'deterministic_lint' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[11px] font-medium text-[#57534E]">
                                {isNumericalCheck
                                  ? 'Numerical Fact Check'
                                  : 'Glossary Rule Check'}
                              </span>
                            </>
                          )}
                        </div>

                        {issue.resolved ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                            <Check className="w-3.5 h-3.5" />
                            <span>Resolved</span>
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            {hasValidParagraphIndex && onRepairParagraphWithIssue && (
                              <button
                                type="button"
                                disabled={stage5Disabled || isRefiningThisParagraph}
                                onClick={() => onRepairParagraphWithIssue(issue)}
                                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-white bg-[#9A3412] rounded-md hover:bg-[#7C2D12] disabled:opacity-60 cursor-pointer"
                              >
                                <Sparkles className="w-3 h-3" />
                                <span>
                                  {isRefiningThisParagraph
                                    ? 'Repairing Paragraph...'
                                    : 'Repair Paragraph with AI'}
                                </span>
                              </button>
                            )}
                            {canApplyFix && (
                              <button
                                type="button"
                                onClick={() => onApplySuggestedFix(issue)}
                                className="px-3 py-1 text-xs font-semibold text-[#9A3412] bg-[#FAF8F5] border border-[#9A3412]/40 rounded-md hover:bg-[#F3EFEA] cursor-pointer"
                              >
                                Apply Suggested Fix
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onMarkIssueResolved(issue.id)}
                              className="px-3 py-1 text-xs font-medium text-[#57534E] bg-[#F3EFEA] rounded-md hover:text-[#1C1917] cursor-pointer"
                            >
                              Dismiss / Resolved
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-[#1C1917]">{issue.description}</p>

                      {(issue.englishExcerpt || issue.banglaExcerpt) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 p-2.5 bg-[#FAF8F5] border border-[#E5E0D8] rounded-lg text-xs">
                          {issue.englishExcerpt && (
                            <div>
                              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#78716C] block mb-0.5">
                                Source English Excerpt
                              </span>
                              <span className="text-[#1C1917]">{issue.englishExcerpt}</span>
                            </div>
                          )}
                          {issue.banglaExcerpt && (
                            <div>
                              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#78716C] block mb-0.5">
                                Flagged Bangla Excerpt
                              </span>
                              <span className="font-bangla text-[#1C1917]">
                                {issue.banglaExcerpt}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {canApplyFix && (
                        <div className="p-3 bg-[#FAF8F5] border border-[#E5E0D8] rounded-lg">
                          <div className="text-[11px] text-[#78716C] mb-1">
                            Suggested Bangla Paragraph Revision:
                          </div>
                          <p className="font-bangla text-sm text-[#1C1917]">
                            {issue.suggestedFix}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="p-8 text-center bg-[#FAF8F5] rounded-xl border border-[#E5E0D8] text-xs text-[#57534E]">
            Run Stage 5 Accuracy Verification after translating to compare the original English manuscript against your Bangla translation.
          </div>
        )}
      </div>

      {/* Stage 4 Literary Editing Report (5 Cols) */}
      <div className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D8] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Feather className="w-4 h-4 text-[#9A3412]" />
              <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                Stage 4 · Literary Editing Log
              </h3>
            </div>
            <p className="text-xs text-[#57534E] mt-0.5">
              Refines sentence flow, rhythm, dialogue quality, and Bangla word choice
            </p>
          </div>

          <button
            type="button"
            onClick={onRunStage4}
            disabled={stage4Disabled}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1C1917] bg-[#F3EFEA] border border-[#D6CFC5] rounded-lg hover:bg-[#EAE4DC] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#9A3412]" />
            <span>{isRunningStage4 ? 'Polishing Prose...' : 'Run Literary Edit (Stage 4)'}</span>
          </button>
        </div>

        {naturalnessConflicts.length > 0 && (
          <div className="space-y-2.5 p-3.5 rounded-lg bg-[#FFFBEB] border border-[#F59E0B]/50">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
              <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
              <span>
                Naturalness–Fidelity Conflicts ({naturalnessConflicts.length}) · Draft Retained
              </span>
            </div>
            {naturalnessConflicts.map((c, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded bg-white border border-[#F59E0B]/30 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#92400E]">
                    Paragraph {c.paragraphIndex + 1} · {c.categories.join(', ')}
                  </span>
                  <span className="text-[10px] font-medium text-[#57534E]">
                    Fidelity draft won
                  </span>
                </div>
                <p className="text-[11px] text-[#57534E]">{c.reason}</p>
                <div className="text-[11px] font-bangla text-[#78716C] line-through">
                  {c.rejectedRewriteBangla}
                </div>
                <div className="text-[11px] font-bangla text-[#1C1917] font-medium">
                  {c.draftBangla}
                </div>
              </div>
            ))}
          </div>
        )}

        {editorialNotes.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#1C1917]">
              Chief Editor Notes
            </div>
            <ul className="space-y-1.5 text-xs text-[#57534E] list-disc pl-4">
              {editorialNotes.map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        {editorialChanges.length > 0 ? (
          <div className="space-y-3 pt-2">
            <div className="text-xs font-semibold text-[#1C1917]">
              Key Stylistic Refinements ({editorialChanges.length})
            </div>
            {editorialChanges.map((change, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#9A3412]">{change.aspect}</span>
                  <span className="text-[#78716C] font-mono-num">
                    Paragraph {change.paragraphIndex + 1}
                  </span>
                </div>
                <div className="text-xs space-y-1">
                  <div className="text-[#78716C] line-through font-bangla">
                    {change.beforeSnippet}
                  </div>
                  <div className="text-[#1C1917] font-medium font-bangla">
                    {change.afterSnippet}
                  </div>
                </div>
                <p className="text-[11px] text-[#57534E]">{change.rationale}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center bg-[#FAF8F5] rounded-xl border border-[#E5E0D8] text-xs text-[#57534E]">
            Run Stage 4 Literary Editing to elevate Bangla sentence cadence and dialogue naturalness after initial translation.
          </div>
        )}
      </div>
    </div>
  );
}

