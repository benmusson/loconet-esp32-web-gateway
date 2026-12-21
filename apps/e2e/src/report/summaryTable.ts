/* SPDX-License-Identifier: GPL-3.0-or-later */
import { withinBudget } from './checks.ts'
import type { ScenarioResult } from './types.ts'

const cell = (result: ScenarioResult, name: string) => {
  const check = result.checks.find((each) => each.name === name)
  if (!check) return ''
  if (check.value === null) return 'n/a'
  if (withinBudget(check)) return String(check.value)
  const over = `**${check.value}** > ${check.limit}`
  return check.known ? `${over} (finding ${check.known})` : over
}

function scenarioTable(results: ScenarioResult[]) {
  const names = [
    ...new Set(results.flatMap((result) => result.checks.map((c) => c.name))),
  ]
  const header = ['project', 'app', 'page', ...names]
  const rows = results.map((result) => [
    result.project ?? '',
    result.app,
    result.page,
    ...names.map((name) => cell(result, name)),
  ])
  return [header, header.map(() => '---'), ...rows]
    .map((row) => `| ${row.join(' | ')} |`)
    .join('\n')
}

/**
 * A Markdown summary with one table per scenario; values over budget are bold with the budget
 * beside them.
 * @param results Every scenario's result.
 */
export function summaryTable(results: ScenarioResult[]): string {
  const scenarios = [...new Set(results.map((result) => result.scenario))]
  const over = (known: boolean) =>
    results.filter((result) =>
      result.checks.some(
        (check) => !withinBudget(check) && Boolean(check.known) === known
      )
    ).length
  const sections = scenarios.map(
    (scenario) =>
      `## ${scenario}\n\n${scenarioTable(results.filter((result) => result.scenario === scenario))}`
  )
  return [
    '# Smoothness report',
    `${results.length} measurements, ${over(false)} over budget, ${over(true)} over for reasons in FINDINGS.md.`,
    ...sections,
  ].join('\n\n')
}
