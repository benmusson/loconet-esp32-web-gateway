import { Field, Input } from '@esp32-web/ui'
import type { TrainZone } from '@loconet-gateway/api'

import type { ConfigErrors } from '../../utils/validateConfig'
import NumberField from '../NumberField'

export interface ZoneBasicsProps {
  zone: TrainZone
  path: string
  errors: ConfigErrors
  onChange: (zone: TrainZone) => void
}

/**
 * A zone's name and the address of the sensor that detects the train in it.
 */
export default function ZoneBasics({
  zone,
  path,
  errors,
  onChange,
}: ZoneBasicsProps) {
  return (
    <div className="field-row">
      <Field label="Name" error={errors[`${path}.name`]}>
        <Input
          value={zone.name}
          maxLength={23}
          aria-invalid={errors[`${path}.name`] ? true : undefined}
          onChange={(event) => onChange({ ...zone, name: event.target.value })}
        />
      </Field>
      <NumberField
        label="Sensor address"
        value={zone.sensor}
        min={1}
        max={2048}
        error={errors[`${path}.sensor`]}
        onValueChange={(sensor) => onChange({ ...zone, sensor })}
      />
    </div>
  )
}
