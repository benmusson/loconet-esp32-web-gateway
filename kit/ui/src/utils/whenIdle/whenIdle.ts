/* SPDX-License-Identifier: GPL-3.0-or-later */
const FALLBACK_DELAY_MS = 200

/**
 * Run work once the browser is idle, or after a short delay where it cannot say when it is idle.
 * @param work What to run.
 * @returns A function that cancels the work if it has not run yet.
 */
export default function whenIdle(work: () => void): () => void {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(work)
    return () => cancelIdleCallback(id)
  }
  const id = setTimeout(work, FALLBACK_DELAY_MS)
  return () => clearTimeout(id)
}
