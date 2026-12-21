/* SPDX-License-Identifier: GPL-3.0-or-later */
/** Where a test lap has got to. */
export interface TestLapState {
  started: boolean
  running: boolean
  answered: number
  total: number
  silent: string[]
}

/**
 * A test lap's progress in a few words, such as `Testing, 3 of 7` or `No answer from Bridge`.
 * @param lap Where the lap has got to, with the names of the places that stayed silent.
 */
export default function testLapStatus({
  started,
  running,
  answered,
  total,
  silent,
}: TestLapState): string {
  if (!started) return 'Not run yet'
  if (running) return `Testing, ${answered} of ${total}`
  if (answered === total) return 'Every place answered'
  if (silent.length === 1) return `No answer from ${silent[0]}`
  return `No answer from ${silent.length} places`
}
