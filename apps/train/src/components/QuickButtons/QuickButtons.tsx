import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import useFunctionChange from '../../hooks/useFunctionChange'
import quickButtons from '../../utils/quickButtons'
import FunctionButton from '../FunctionButton'

export interface QuickButtonsProps {
  train: TrainStatus
  config: TrainConfig
}

/**
 * The bell and the lights as small buttons beside the main action on phones.
 */
export default function QuickButtons({ train, config }: QuickButtonsProps) {
  const { change } = useFunctionChange()
  const buttons = quickButtons(config)
  if (buttons.length === 0) return null
  return (
    <div className="quick-buttons">
      {buttons.map((button) => (
        <FunctionButton
          key={button.number}
          button={button}
          on={train.functions[button.number] ?? false}
          onChange={(on) => change(button.number, on)}
          quick
        />
      ))}
    </div>
  )
}
