/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction } from '@loconet-web-gateway/api'
import { List, Row, SwitchRow } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import { BUTTON_LABEL_LENGTH, RANGES } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'

export interface ButtonDetailProps {
  button: TrainFunction
  index: number
  errors: ConfigErrors
  onChange: (button: TrainFunction) => void
  onRemove: () => void
}

/**
 * One extra button: its label on the home screen, which button on the train it presses, and
 * whether it works only while held.
 */
export default function ButtonDetail({
  button,
  index,
  errors,
  onChange,
  onRemove,
}: ButtonDetailProps) {
  const error = (field: string) => errors[`functions.${index}.${field}`]
  return (
    <>
      <List footer="A hold button works only while it is pressed, like a whistle.">
        <Row label="Label" field error={error('label')}>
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
        </Row>
        <StepperRow
          label="Button on the train"
          value={button.number}
          range={RANGES.functionNumber}
          error={error('number')}
          onValueChange={(number) => onChange({ ...button, number })}
        />
        <SwitchRow
          label="Hold to use"
          checked={button.momentary}
          onCheckedChange={(momentary) => onChange({ ...button, momentary })}
        />
      </List>
      <List>
        <Row label="Remove this button" tone="danger" onClick={onRemove} />
      </List>
    </>
  )
}
