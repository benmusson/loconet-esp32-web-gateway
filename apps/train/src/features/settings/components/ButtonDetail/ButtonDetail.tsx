/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainFunction } from '@loconet-web-gateway/api'
import {
  ActionRow,
  List,
  SwitchRow,
  TextFieldRow,
} from '@loconet-web-gateway/ui'
import StepperRow from '../../../../components/StepperRow'
import useFieldBinder from '../../../../hooks/useFieldBinder'
import type { FormErrors } from '../../../../utils/formErrors'

export interface ButtonDetailProps {
  button: TrainFunction
  index: number
  errors: FormErrors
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
  const field = useFieldBinder(
    button,
    onChange,
    errors,
    `train.functions.${index}`
  )
  return (
    <>
      <List footer="The timetable turns the lights on when it starts and off when it finishes. A hold button works only while it is pressed, like a whistle.">
        <TextFieldRow
          {...field.text('label')}
          placeholder={`Button ${button.number}`}
        />
        <StepperRow {...field.number('number')} />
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
