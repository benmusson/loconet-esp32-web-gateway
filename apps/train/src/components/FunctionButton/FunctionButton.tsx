import { Toggle } from '@esp32-web/ui'
import type { TrainFunction } from '@loconet-gateway/api'

import useMomentaryPress from '../../hooks/useMomentaryPress'

export interface FunctionButtonProps {
  button: TrainFunction
  on: boolean
  disabled: boolean
  onChange: (on: boolean) => void
}

/**
 * One function button: a toggle, or for momentary functions a button that is on while held.
 */
export default function FunctionButton({
  button,
  on,
  disabled,
  onChange,
}: FunctionButtonProps) {
  const press = useMomentaryPress(onChange)
  if (!button.momentary) {
    return (
      <Toggle
        size="lg"
        pressed={on}
        disabled={disabled}
        onPressedChange={onChange}
      >
        {button.label}
      </Toggle>
    )
  }
  return (
    <button
      type="button"
      className="ui-toggle function-hold"
      data-size="lg"
      aria-pressed={on}
      disabled={disabled}
      {...press}
    >
      {button.label}
    </button>
  )
}
