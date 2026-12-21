/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction, TrainStatus } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'

import useTrain from '../../../../hooks/useTrain'
import isPowered from '../../../../utils/isPowered'
import useFunctionChange from '../../hooks/useFunctionChange'
import FunctionKey from '../FunctionKey'
import './functionKeys.css'

export interface FunctionKeysProps {
  train: TrainStatus
  buttons: TrainFunction[]
  label?: string
}

/**
 * The train's function keys, such as the lights and any extra buttons: a row of round keys, or
 * one full-width key when the lights are all there is. Momentary ones act while held. Without
 * track power they show as unavailable.
 */
export default function FunctionKeys({
  train,
  buttons,
  label = 'Train buttons',
}: FunctionKeysProps) {
  const { change, error } = useFunctionChange()
  const powered = useTrain((state) => isPowered(state.power.state))
  if (buttons.length === 0) return null
  return (
    <section className="function-keys" aria-label={label}>
      <div className="function-keys-row">
        {buttons.map((button) => (
          <FunctionKey
            key={button.number}
            button={button}
            on={train.functions[button.number] ?? false}
            change={change}
            unavailable={!powered}
            wide={buttons.length === 1}
          />
        ))}
      </div>
      <ErrorText error={error} />
    </section>
  )
}
