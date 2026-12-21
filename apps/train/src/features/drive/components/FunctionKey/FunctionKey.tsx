/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction } from '@loconet-web-gateway/api'
import { IconKey } from '@loconet-web-gateway/ui'

import functionIcon from '../../../../utils/functionIcon'
import useTrainFunction from '../../hooks/useTrainFunction'

export interface FunctionKeyProps {
  button: TrainFunction
  reported: boolean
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
  reported,
  unavailable,
  wide,
}: FunctionKeyProps) {
  const { on: shown, change } = useTrainFunction(button.number, reported)
  return (
    <IconKey
      icon={functionIcon(button.label)}
      label={button.label}
      on={shown}
      momentary={button.momentary}
      disabled={unavailable}
      wide={wide}
      state={wide ? keyState(shown, button.momentary, unavailable) : undefined}
      onChange={change}
    />
  )
}
