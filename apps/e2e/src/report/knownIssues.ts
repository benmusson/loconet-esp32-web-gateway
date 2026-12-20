import type { ScenarioResult } from './types.ts'

/** A measurement over budget for a reason written up in FINDINGS.md, left for the rewrite. */
export interface KnownIssue {
  scenario: string
  app: string
  page: string
  checks: string[]
  finding: number
}

const FRAME_CHECKS = ['p95Ms', 'droppedPercent', 'worstMs', 'blockingMs']

/**
 * The train app's pages are being rewritten, so what the tests find in them is written up in
 * FINDINGS.md instead of fixed. These checks are reported but do not fail the run; delete an
 * entry once the rewrite fixes it.
 */
export const KNOWN_ISSUES: KnownIssue[] = [
  {
    scenario: 'idle',
    app: 'train',
    page: 'home',
    checks: [
      'layoutsPerSecond',
      'styleRecalcsPerSecond',
      'scriptMsPerSecond',
      'mutationsPerSecond',
      'mainThreadAnimations',
    ],
    finding: 1,
  },
  {
    scenario: 'scroll',
    app: 'train',
    page: 'home',
    checks: FRAME_CHECKS,
    finding: 3,
  },
  {
    scenario: 'scroll',
    app: 'train',
    page: 'home',
    checks: ['pinnedJumps'],
    finding: 4,
  },
  {
    scenario: 'viewport',
    app: 'train',
    page: 'home',
    checks: ['anchorShiftPx'],
    finding: 6,
  },
  {
    scenario: 'viewport',
    app: 'train',
    page: 'home',
    checks: ['canvasMismatches'],
    finding: 9,
  },
  {
    scenario: 'navigation',
    app: 'train',
    page: 'home >',
    checks: ['msToContent'],
    finding: 8,
  },
  {
    scenario: 'navigation',
    app: 'train',
    page: 'settings > home',
    checks: ['msToContent'],
    finding: 8,
  },
]

/**
 * The finding that explains a check over budget, if there is one.
 * @param result The scenario's result.
 * @param check The check's name.
 */
export const knownFinding = (result: ScenarioResult, check: string) =>
  KNOWN_ISSUES.find(
    (issue) =>
      issue.scenario === result.scenario &&
      issue.app === result.app &&
      result.page.startsWith(issue.page) &&
      issue.checks.includes(check)
  )?.finding
