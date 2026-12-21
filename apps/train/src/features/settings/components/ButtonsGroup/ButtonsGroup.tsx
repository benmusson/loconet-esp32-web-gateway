/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction } from '@loconet-web-gateway/api'
import { List, Row } from '@loconet-web-gateway/ui'

import AddRow from '../../../../components/AddRow'
import { BUTTON_LIMIT, FUNCTION_NUMBERS } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'
import settingsHash from '../../utils/settingsHash'

export interface ButtonsGroupProps {
  buttons: TrainFunction[]
  errors: ConfigErrors
  onChange: (buttons: TrainFunction[]) => void
}

/**
 * The extra buttons on the home screen beside the lights, each opening its own page, and a row
 * to add another while there is a button on the train left to use.
 */
export default function ButtonsGroup({
  buttons,
  errors,
  onChange,
}: ButtonsGroupProps) {
  const used = new Set(buttons.map((button) => button.number))
  const free = FUNCTION_NUMBERS.find((number) => !used.has(number))
  const add = (number: number) => {
    onChange([
      ...buttons,
      { number, label: `Button ${number}`, momentary: false },
    ])
    location.hash = settingsHash('buttons', buttons.length + 1)
  }
  return (
    <List
      header="Buttons"
      footer={
        <>
          <p>
            Extra buttons on the home screen beside the lights, for locos with
            more, such as a sound.
          </p>
          {errors.functions && (
            <p className="settings-error">{errors.functions}</p>
          )}
        </>
      }
    >
      {buttons.map((button, index) => {
        const path = `functions.${index}`
        const wrong = Object.keys(errors).some((field) =>
          field.startsWith(`${path}.`)
        )
        return (
          <Row
            key={path}
            label={button.label.trim() || `Button ${index + 1}`}
            detail={button.momentary ? 'Hold to use' : undefined}
            value={`Button ${button.number}`}
            href={settingsHash('buttons', index + 1)}
            accessory="chevron"
            error={wrong ? 'Something here needs fixing.' : undefined}
          />
        )
      })}
      {buttons.length < BUTTON_LIMIT && free !== undefined && (
        <AddRow label="Add a button" onAdd={() => add(free)} />
      )}
    </List>
  )
}
