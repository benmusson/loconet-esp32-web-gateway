/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction, TrainStatus } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import type { ReactNode } from 'react'

import useTrain from '../../../../hooks/useTrain'
import isPowered from '../../../../utils/isPowered'
import useFunctionError from '../../hooks/useFunctionError'
import FunctionKey from '../FunctionKey'
import './functionKeys.css'

export interface FunctionKeysProps {
  train: TrainStatus
  buttons: TrainFunction[]
  label?: string
  round?: boolean
  extra?: ReactNode
}

/**
 * The train's function keys, such as the lights and any extra buttons: a row of round keys, or
 * one full-width key when the lights are all there is, unless they are always `round`. Momentary ones act while held. Without
 * track power they show as unavailable. An `extra` key, such as the village lights, joins the end of the row.
 */
export default function FunctionKeys({
  train,
  buttons,
  label = 'Train buttons',
  round = false,
  extra,
}: FunctionKeysProps) {
  const error = useFunctionError()
  const powered = useTrain((state) => isPowered(state.power.state))
  if (buttons.length === 0 && !extra) return null
  return (
    <section className="function-keys" aria-label={label}>
      <div className="function-keys-row">
        {buttons.map((button) => (
          <FunctionKey
            key={button.number}
            button={button}
            reported={train.functions[button.number] ?? false}
            unavailable={!powered}
            wide={!round && !extra && buttons.length === 1}
          />
        ))}
        {extra}
      </div>
      <ErrorText error={error} />
    </section>
  )
}
