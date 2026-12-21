/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { List, Row } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import { FUNCTION_NUMBERS, RANGES } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'

export interface TrainGroupProps {
  config: TrainConfig
  errors: ConfigErrors
  onChange: (config: TrainConfig) => void
}

/**
 * The train itself: its number, the fastest anyone can drive it, and which button on the train
 * turns its lights on.
 */
export default function TrainGroup({
  config,
  errors,
  onChange,
}: TrainGroupProps) {
  return (
    <List
      header="Train"
      footer="The train number is the address set in the train. Nobody can drive it faster than the top speed. Lights is the button on the train that turns its lights on."
    >
      <StepperRow
        label="Train number"
        value={config.address}
        range={RANGES.address}
        error={errors.address}
        onValueChange={(address) => onChange({ ...config, address })}
      />
      <StepperRow
        label="Top speed"
        value={config.speed_limit}
        range={RANGES.speed}
        error={errors.speed_limit}
        onValueChange={(speed_limit) => onChange({ ...config, speed_limit })}
      />
      <Row label="Lights" field error={errors.lights_function}>
        <select
          className="ui-row-select"
          value={
            config.lights_function === null
              ? 'none'
              : String(config.lights_function)
          }
          onChange={(event) =>
            onChange({
              ...config,
              lights_function:
                event.target.value === 'none'
                  ? null
                  : Number(event.target.value),
            })
          }
        >
          <option value="none">No lights</option>
          {FUNCTION_NUMBERS.map((number) => (
            <option key={number} value={number}>
              Button {number}
            </option>
          ))}
        </select>
      </Row>
    </List>
  )
}
