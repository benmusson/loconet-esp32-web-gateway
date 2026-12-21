/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainLoco } from '@loconet-web-gateway/api'
import { List } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'

import AddRow from '../../../../components/AddRow'
import StepperRow from '../../../../components/StepperRow'
import {
  BUTTON_LIMIT,
  FUNCTION_NUMBERS,
  RANGES,
} from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'
import lightsAt from '../../utils/lightsAt'
import settingsPath from '../../utils/settingsPath'
import ButtonRow from '../ButtonRow'

export interface TrainGroupProps {
  train: TrainLoco
  errors: ConfigErrors
  onChange: (train: TrainLoco) => void
}

const WRONG = 'Something here needs fixing.'

/**
 * The train: its number, the fastest anyone can drive it, and its buttons, each opening its own
 * page, with the bulb on the one that is the lights. A last row adds a button while there is one
 * on the train left to use.
 */
export default function TrainGroup({
  train,
  errors,
  onChange,
}: TrainGroupProps) {
  const { functions } = train
  const used = new Set(functions.map((button) => button.number))
  const free = FUNCTION_NUMBERS.find((number) => !used.has(number))
  const navigate = useNavigate()
  const add = (number: number) => {
    const button = {
      number,
      label: `Button ${number}`,
      momentary: false,
      lights: false,
    }
    onChange({ ...train, functions: [...functions, button] })
    navigate(settingsPath('buttons', functions.length + 1))
  }
  return (
    <List
      header="Train"
      footer={
        <>
          <p>
            The train number is the address set in the train. Nobody can drive
            it faster than the top speed. The bulb marks the lights: the
            timetable turns them on when it starts and off when it finishes.
          </p>
          {errors['train.functions'] && (
            <p className="settings-error">{errors['train.functions']}</p>
          )}
        </>
      }
    >
      <StepperRow
        label="Train number"
        value={train.address}
        range={RANGES.address}
        error={errors['train.address']}
        onValueChange={(address) => onChange({ ...train, address })}
      />
      <StepperRow
        label="Top speed"
        value={train.speed_limit}
        range={RANGES.speed}
        error={errors['train.speed_limit']}
        onValueChange={(speed_limit) => onChange({ ...train, speed_limit })}
      />
      {functions.map((button, index) => {
        const path = `train.functions.${index}.`
        const wrong = Object.keys(errors).some((field) =>
          field.startsWith(path)
        )
        return (
          <ButtonRow
            key={path}
            button={button}
            name={button.label.trim() || `Button ${index + 1}`}
            href={settingsPath('buttons', index + 1)}
            error={wrong ? WRONG : undefined}
            onLightsChange={(lights) =>
              onChange({
                ...train,
                functions: lightsAt(functions, lights ? index : null),
              })
            }
          />
        )
      })}
      {functions.length < BUTTON_LIMIT && free !== undefined && (
        <AddRow label="Add a button" onAdd={() => add(free)} />
      )}
    </List>
  )
}
