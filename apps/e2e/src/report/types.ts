/* SPDX-License-Identifier: GPL-3.0-or-later */
/** A measured value held to a budget. */
export interface Check {
  name: string
  value: number | null
  limit: number
  known?: number
}

/** What one scenario measured, as the report stores it. */
export interface ScenarioResult {
  scenario: string
  app: string
  page: string
  project?: string
  checks: Check[]
  metrics: Record<string, unknown>
}

/** The name of the attachment that carries a scenario's result. */
export const RESULT_ATTACHMENT = 'smooth-result'
