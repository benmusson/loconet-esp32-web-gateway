/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ScenarioResult } from './types.ts'

/** A measurement over budget for a reason written up in FINDINGS.md, left for later. */
export interface KnownIssue {
  scenario: string
  app: string
  page: string
  checks: string[]
  finding: number
}

/**
 * Checks over budget for a reason written up in FINDINGS.md and left for later: reported, but they
 * do not fail the run. Empty while every finding is fixed.
 */
export const KNOWN_ISSUES: KnownIssue[] = []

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
