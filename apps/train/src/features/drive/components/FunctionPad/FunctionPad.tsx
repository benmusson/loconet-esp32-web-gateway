/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { ErrorText, trainButtons } from '@loconet-web-gateway/common'

import useTrain from '../../../../hooks/useTrain'
import isPowered from '../../../../utils/isPowered'
import useFunctionChange from '../../hooks/useFunctionChange'
import FunctionButton from '../FunctionButton'
import './functionPad.css'

export interface FunctionPadProps {
  train: TrainStatus
  config: TrainConfig
}

/**
 * The lights and the configured function buttons. Momentary buttons act while held.
 */
export default function FunctionPad({ train, config }: FunctionPadProps) {
  const { change, error } = useFunctionChange()
  const powered = useTrain((state) => isPowered(state.power.state))
  const buttons = trainButtons(config)
  if (buttons.length === 0) return null

  return (
    <section className="function-pad" aria-label="Train buttons">
      <div
        className="function-pad-grid"
        data-count={Math.min(buttons.length, 4)}
      >
        {buttons.map((button) => (
          <FunctionButton
            key={button.number}
            button={button}
            on={train.functions[button.number] ?? false}
            onChange={(on) => change(button.number, on)}
            unavailable={!powered}
          />
        ))}
      </div>
      <ErrorText error={error} />
    </section>
  )
}
