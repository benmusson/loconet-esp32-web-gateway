/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface Coalescer<T> {
  push: (value: T) => Promise<void>
  cancel: () => void
  readonly busy: boolean
}

/**
 * Send values one at a time, skipping every value that was replaced before its turn. Dragging a
 * slider then sends the value it ends on without queueing every step in between.
 * @param send Sends one value.
 * @returns `push` queues a value and resolves once nothing is left to send, rejecting with the
 * last error if a send failed; `cancel` drops the queued value; `busy` is true while sending.
 */
export default function coalesce<T>(
  send: (value: T) => Promise<unknown>
): Coalescer<T> {
  let queued: { value: T } | null = null
  let running: Promise<void> | null = null

  const drain = async () => {
    let failure: unknown = null
    let failed = false
    while (queued) {
      const { value } = queued
      queued = null
      try {
        await send(value)
        failed = false
      } catch (error) {
        failure = error
        failed = true
      }
    }
    if (failed) throw failure
  }

  return {
    push(value) {
      queued = { value }
      running ??= drain().finally(() => {
        running = null
      })
      return running
    },
    cancel() {
      queued = null
    },
    get busy() {
      return running !== null
    },
  }
}
