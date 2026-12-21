/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction } from '@loconet-web-gateway/api'
import { IconKey, useOptimisticValue } from '@loconet-web-gateway/ui'

import functionIcon from '../../../../utils/functionIcon'

export interface FunctionKeyProps {
  button: TrainFunction
  on: boolean
  change: (number: number, on: boolean, failed: () => void) => void
  unavailable: boolean
  wide: boolean
}

function keyState(on: boolean, momentary: boolean, unavailable: boolean) {
  if (unavailable) return 'No power'
  if (momentary) return 'Hold'
  return on ? 'On' : 'Off'
}

/**
 * One of the train's functions as a round key, or a full-width row when it stands alone. It turns on the moment it is pressed, then
 * follows what the gateway reports, and goes back if the gateway refuses.
 */
export default function FunctionKey({
  button,
  on,
  change,
  unavailable,
  wide,
}: FunctionKeyProps) {
  const [shown, show, reset] = useOptimisticValue(on)
  return (
    <IconKey
      icon={functionIcon(button.label)}
      label={button.label}
      on={shown}
      momentary={button.momentary}
      disabled={unavailable}
      wide={wide}
      state={wide ? keyState(shown, button.momentary, unavailable) : undefined}
      onChange={(next) => {
        show(next)
        change(button.number, next, reset)
      }}
    />
  )
}
