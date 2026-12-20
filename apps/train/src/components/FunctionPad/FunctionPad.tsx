import { errorMessage } from '@esp32-web/ui'
import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'
import { ErrorText } from '@loconet-gateway/common'
import { useState } from 'react'

import { driveTrain } from '../../store'
import trainButtons from '../../utils/trainButtons'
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
  const [error, setError] = useState<string | null>(null)
  const buttons = trainButtons(config)
  if (buttons.length === 0) return null

  const change = (number: number, on: boolean) => {
    setError(null)
    driveTrain({ functions: { [String(number)]: on } }).catch((thrown) =>
      setError(errorMessage(thrown))
    )
  }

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
          />
        ))}
      </div>
      <ErrorText error={error} />
    </section>
  )
}
