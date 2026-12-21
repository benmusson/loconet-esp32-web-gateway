/* SPDX-License-Identifier: GPL-3.0-or-later */

import { gateway } from '@loconet-web-gateway/common'
import { errorMessage } from '@loconet-web-gateway/ui'
import { useEffect } from 'react'

import { gatewayStore, showToast } from '../../../../store'
import powerLook from '../../../../utils/powerLook'

function isTyping(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null
  return Boolean(
    element?.closest('input, textarea, select, [contenteditable="true"]')
  )
}

/**
 * Switch track power with the P key anywhere outside a text field, asking first before turning it
 * off.
 */
export default function usePowerShortcut(): void {
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'p') return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (isTyping(event.target)) return
      const look = powerLook(gatewayStore.getState().power.state)
      if (look.command === 'off' && !window.confirm('Turn track power off?')) {
        return
      }
      gateway
        .setPower({ state: look.command })
        .then(() =>
          showToast({
            message:
              look.command === 'off' ? 'Track power off' : 'Track power on',
            tone: 'info',
          })
        )
        .catch((error: unknown) =>
          showToast({ message: errorMessage(error), tone: 'danger' })
        )
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [])
}
