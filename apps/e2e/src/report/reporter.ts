/* SPDX-License-Identifier: GPL-3.0-or-later */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type {
  FullConfig,
  Reporter,
  TestCase,
  TestResult,
} from '@playwright/test/reporter'

import { summaryTable } from './summaryTable.ts'
import { RESULT_ATTACHMENT, type ScenarioResult } from './types.ts'

/**
 * Collects every scenario's measurements into `report/results.json` and a Markdown summary in
 * `report/summary.md`, and prints the summary at the end of the run.
 */
export default class SmoothReporter implements Reporter {
  private results: ScenarioResult[] = []
  private folder = 'report'

  onBegin(config: FullConfig) {
    this.folder = join(config.rootDir, '..', 'report')
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const project = test.parent.project()?.name
    for (const attachment of result.attachments) {
      if (attachment.name !== RESULT_ATTACHMENT || !attachment.body) continue
      const measured = JSON.parse(attachment.body.toString()) as ScenarioResult
      this.results.push({ ...measured, project })
    }
  }

  onEnd() {
    if (!this.results.length) return
    mkdirSync(this.folder, { recursive: true })
    const summary = summaryTable(this.results)
    writeFileSync(
      join(this.folder, 'results.json'),
      JSON.stringify(this.results, null, 2)
    )
    writeFileSync(join(this.folder, 'summary.md'), `${summary}\n`)
    console.log(`\n${summary}\n`)
  }

  printsToStdio() {
    return false
  }
}
