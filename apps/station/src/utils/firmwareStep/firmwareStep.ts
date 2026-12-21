/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { FirmwareUpdate } from '../../hooks/useFirmwareUpdate'

export const FIRMWARE_STEPS = ['Upload', 'Restart', 'Check'] as const

export interface FirmwareStep {
  index: number
  state: 'active' | 'failed' | 'done'
}

/**
 * Which step of a firmware update is under way and how it is going, or null before one starts.
 * An index past the last step means every step is done.
 * @param update The update's progress.
 */
export default function firmwareStep(
  update: FirmwareUpdate
): FirmwareStep | null {
  switch (update.phase) {
    case 'idle':
      return null
    case 'uploading':
      return { index: 0, state: 'active' }
    case 'failed':
      return { index: 0, state: 'failed' }
    case 'restarting':
      return { index: 1, state: update.overdue ? 'failed' : 'active' }
    case 'done':
      if (update.outcome === 'installed') {
        return { index: FIRMWARE_STEPS.length, state: 'done' }
      }
      return {
        index: 2,
        state: update.outcome === 'rolled_back' ? 'failed' : 'active',
      }
  }
}
