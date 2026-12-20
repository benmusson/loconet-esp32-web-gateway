import { Card, Field, Select } from '@esp32-web/ui'
import type { TrainConfig } from '@loconet-gateway/api'

import type { ConfigErrors } from '../../utils/validateConfig'
import NumberField from '../NumberField'

export interface TrainEditorProps {
  config: TrainConfig
  errors: ConfigErrors
  onChange: (config: TrainConfig) => void
}

const lightsChoices = [
  { value: 'none', label: 'No lights' },
  ...Array.from({ length: 29 }, (_, number) => ({
    value: String(number),
    label: `Button ${number} on the train`,
  })),
]

/**
 * The train number, its speeds and which button on the train turns its lights on.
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
          min={0}
          max={9999}
          error={errors.address}
          onValueChange={(address) => onChange({ ...config, address })}
        />
        <NumberField
          label="Running speed"
          hint="How fast it goes in the show, 0 to 126"
          value={config.cruise_speed}
          min={0}
          max={126}
          error={errors.cruise_speed}
          onValueChange={(cruise_speed) =>
            onChange({ ...config, cruise_speed })
          }
        />
        <NumberField
          label="Top speed"
          hint="The fastest anyone can drive it"
          value={config.speed_limit}
          min={0}
          max={126}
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
