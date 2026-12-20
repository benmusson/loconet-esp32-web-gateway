import { Icon } from '@esp32-web/ui'
import type { TrainFunction } from '@loconet-gateway/api'

import useMomentaryPress from '../../hooks/useMomentaryPress'
import functionIcon from '../../utils/functionIcon'
import holdHint from '../../utils/holdHint'

export interface FunctionButtonProps {
  button: TrainFunction
  on: boolean
  onChange: (on: boolean) => void
  quick?: boolean
  unavailable?: boolean
}

/**
 * One big function button with an icon: a toggle that glows while on, or for momentary
 * functions a button that acts while held, with a little bounce. Without track power it shows as
 * unavailable. A quick button is the
 * small version, without the hint, for the phone's action bar.
 */
export default function FunctionButton({
  button,
  on,
  onChange,
  quick = false,
  unavailable = false,
}: FunctionButtonProps) {
  const press = useMomentaryPress(onChange)
  const content = (
    <>
      <span className="function-button-icon">
        <Icon name={functionIcon(button.label)} size={quick ? 22 : 26} />
      </span>
      <span className="function-button-label">{button.label}</span>
      {!quick && (
        <span className="function-button-hint">
          {unavailable
            ? 'No power'
            : button.momentary
              ? holdHint(button.label)
              : on
                ? 'On'
                : 'Off'}
        </span>
      )}
    </>
  )
  if (button.momentary) {
    return (
      <button
        type="button"
        className="function-button"
        data-quick={quick || undefined}
        data-momentary
        aria-pressed={on && !unavailable}
        disabled={unavailable}
        {...press}
      >
        {content}
      </button>
    )
  }
  return (
    <button
      type="button"
      className="function-button"
      data-quick={quick || undefined}
      aria-pressed={on && !unavailable}
      disabled={unavailable}
      onClick={() => onChange(!on)}
    >
      {content}
    </button>
  )
}
