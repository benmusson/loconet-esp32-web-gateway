/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction } from '@loconet-web-gateway/api'
import { ActionRow, FieldRow, List, SwitchRow } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import { BUTTON_LABEL_LENGTH, RANGES } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'

export interface ButtonDetailProps {
  button: TrainFunction
  index: number
  errors: ConfigErrors
  onChange: (button: TrainFunction) => void
  onLightsChange: (lights: boolean) => void
  onRemove: () => void
}

/**
 * One of the train's buttons: its label on the home screen, which button on the train it
 * presses, whether it is the lights and whether it works only while held.
 */
export default function ButtonDetail({
  button,
  index,
  errors,
  onChange,
  onLightsChange,
  onRemove,
}: ButtonDetailProps) {
  const error = (field: string) => errors[`train.functions.${index}.${field}`]
  return (
    <>
      <List footer="The timetable turns the lights on when it starts and off when it finishes. A hold button works only while it is pressed, like a whistle.">
        <FieldRow label="Label" error={error('label')}>
          <input
            className="ui-row-input"
            data-align="end"
            value={button.label}
            maxLength={BUTTON_LABEL_LENGTH}
            placeholder={`Button ${button.number}`}
            autoComplete="off"
            enterKeyHint="done"
            aria-invalid={error('label') ? true : undefined}
            onChange={(event) =>
              onChange({ ...button, label: event.target.value })
            }
          />
        </FieldRow>
        <StepperRow
          label="Button on the train"
          value={button.number}
          range={RANGES.functionNumber}
          error={error('number')}
          onValueChange={(number) => onChange({ ...button, number })}
        />
        <SwitchRow
          label="Lights"
          checked={button.lights}
          onCheckedChange={onLightsChange}
        />
        <SwitchRow
          label="Hold to use"
          checked={button.momentary}
          disabled={button.lights}
          onCheckedChange={(momentary) => onChange({ ...button, momentary })}
        />
      </List>
      <List>
        <ActionRow
          label="Remove this button"
          tone="danger"
          onClick={onRemove}
        />
      </List>
    </>
  )
}
