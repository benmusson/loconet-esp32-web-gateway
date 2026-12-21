/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig } from '@loconet-web-gateway/api'
import { Card, Field, Select } from '@loconet-web-gateway/ui'

import NumberField from '../../../../components/NumberField'
import { FUNCTION_NUMBERS, RANGES } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'

export interface TrainEditorProps {
  config: TrainConfig
  errors: ConfigErrors
  onChange: (config: TrainConfig) => void
}

const lightsChoices = [
  { value: 'none', label: 'No lights' },
  ...FUNCTION_NUMBERS.map((number) => ({
    value: String(number),
    label: `Button ${number} on the train`,
  })),
]

/**
 * The train number, its top speed and which button on the train turns its lights on.
 */
export default function TrainEditor({
  config,
  errors,
  onChange,
}: TrainEditorProps) {
  return (
    <Card>
      <div className="field-row">
        <NumberField
          label="Train number"
          value={config.address}
          {...RANGES.address}
          error={errors.address}
          onValueChange={(address) => onChange({ ...config, address })}
        />
        <NumberField
          label="Top speed"
          hint="The fastest anyone can drive it"
          value={config.speed_limit}
          {...RANGES.speed}
          error={errors.speed_limit}
          onValueChange={(speed_limit) => onChange({ ...config, speed_limit })}
        />
        <Field
          label="Lights"
          hint="Which button on the train turns its lights on"
          error={errors.lights_function}
        >
          <Select
            value={
              config.lights_function === null
                ? 'none'
                : String(config.lights_function)
            }
            options={lightsChoices}
            onValueChange={(value) =>
              onChange({
                ...config,
                lights_function: value === 'none' ? null : Number(value),
              })
            }
          />
        </Field>
      </div>
    </Card>
  )
}
