/* SPDX-License-Identifier: GPL-3.0-or-later */

import { TRAIN_FUNCTION_LIMIT, type TrainLoco } from '@loconet-web-gateway/api'
import { List } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'
import AddRow from '../../../../components/AddRow'
import StepperRow from '../../../../components/StepperRow'
import useFieldBinder from '../../../../hooks/useFieldBinder'
import { FUNCTION_NUMBERS } from '../../../../utils/configLimits'
import errorsUnder, { needsFixing } from '../../../../utils/errorsUnder'
import type { FormErrors } from '../../../../utils/formErrors'
import buttonName from '../../utils/buttonName'
import lightsAt from '../../utils/lightsAt'
import settingsPath from '../../utils/settingsPath'
import ButtonRow from '../ButtonRow'

export interface TrainGroupProps {
  train: TrainLoco
  errors: FormErrors
  onChange: (train: TrainLoco) => void
}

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
  const field = useFieldBinder(train, onChange, errors, 'train')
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
      <StepperRow {...field.number('address')} />
      <StepperRow {...field.number('speed_limit')} />
      {functions.map((button, index) => {
        const path = `train.functions.${index}.`
        return (
          <ButtonRow
            key={path}
            button={button}
            name={buttonName(button, index + 1)}
            href={settingsPath('buttons', index + 1)}
            error={needsFixing(errorsUnder(errors, path))}
            onLightsChange={(lights) =>
              onChange({
                ...train,
                functions: lightsAt(functions, lights ? index : null),
              })
            }
          />
        )
      })}
      {functions.length < TRAIN_FUNCTION_LIMIT && free !== undefined && (
        <AddRow label="Add a button" onAdd={() => add(free)} />
      )}
    </List>
  )
}
