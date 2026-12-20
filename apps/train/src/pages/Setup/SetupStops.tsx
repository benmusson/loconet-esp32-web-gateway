import { Input, Switch } from '@esp32-web/ui'
import type { TrainZone } from '@loconet-gateway/api'

import numberedZones from '../../utils/numberedZones'
import type { SetupStepProps } from './setupStep'

/**
 * Setup step 4: name the stops in the order the train passes them and say where it stops to let
 * people on. Track spot numbers are under Advanced.
 */
export default function SetupStops({
  config,
  errors,
  onChange,
}: SetupStepProps) {
  const update = (index: number, zone: TrainZone) =>
    onChange({
      ...config,
      zones: config.zones.map((current, at) => (at === index ? zone : current)),
    })
  return (
    <>
      <p className="setup-intro">
        Give each stop a name, like Bakery or Church, and switch on "Stops here"
        where people get on.
      </p>
      <ol className="setup-stops">
        {numberedZones(config.zones).map(({ zone, number }) => {
          const path = `zones.${number - 1}`
          const problem = errors[`${path}.name`] ?? errors[`${path}.sensor`]
          return (
            <li key={number}>
              <div className="setup-stop">
                <span className="zone-row-number" aria-hidden>
                  {number}
                </span>
                <Input
                  value={zone.name}
                  maxLength={23}
                  aria-label={`Name of stop ${number}`}
                  aria-invalid={errors[`${path}.name`] ? true : undefined}
                  onChange={(event) =>
                    update(number - 1, { ...zone, name: event.target.value })
                  }
                />
                <Switch
                  label="Stops here"
                  checked={zone.station}
                  onCheckedChange={(station) =>
                    update(number - 1, { ...zone, station })
                  }
                />
              </div>
              {problem && <p className="zone-row-error">{problem}</p>}
            </li>
          )
        })}
      </ol>
      <details className="setup-advanced">
        <summary>Advanced: track spot numbers</summary>
        <ol className="setup-spot-numbers">
          {numberedZones(config.zones).map(({ zone, number }) => (
            <li key={number}>
              <span>{zone.name}</span>
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                max={2048}
                value={Number.isNaN(zone.sensor) ? '' : zone.sensor}
                aria-label={`Track spot of ${zone.name}`}
                onChange={(event) =>
                  update(number - 1, {
                    ...zone,
                    sensor:
                      event.target.value === ''
                        ? Number.NaN
                        : Number(event.target.value),
                  })
                }
              />
            </li>
          ))}
        </ol>
      </details>
    </>
  )
}
