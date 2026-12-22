/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'
import { useBlocker } from 'react-router'

import LeaveSheet from '../../components/LeaveSheet'

export interface LeaveGuardOptions {
  pending: boolean
  saving?: boolean
  onSave?: () => Promise<boolean>
  onDiscard?: () => void
  stays?: (to: string) => boolean
}

/**
 * Ask before leaving a page with changes that aren't saved: save them (when they can be), throw them away, or keep
 * editing. Moves to a path `stays` accepts go ahead without asking.
 * @param options Whether changes are waiting, whether they are being saved, how to save and discard them, and which
 * paths count as staying.
 * @returns The sheet that asks, to render with the page.
 */
export default function useLeaveGuard({
  pending,
  saving = false,
  onSave,
  onDiscard,
  stays = () => false,
}: LeaveGuardOptions): ReactNode {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      pending &&
      currentLocation.pathname !== nextLocation.pathname &&
      !stays(nextLocation.pathname)
  )
  return (
    <LeaveSheet
      open={blocker.state === 'blocked'}
      busy={saving}
      onSave={
        onSave &&
        (async () => {
          if (await onSave()) blocker.proceed?.()
          else blocker.reset?.()
        })
      }
      onDiscard={() => {
        onDiscard?.()
        blocker.proceed?.()
      }}
      onStay={() => blocker.reset?.()}
    />
  )
}
