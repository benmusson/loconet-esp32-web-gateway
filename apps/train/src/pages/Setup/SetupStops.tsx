import { Input, Switch } from '@esp32-web/ui'
import type { TrainZone } from '@loconet-gateway/api'

import numberedZones from '../../utils/numberedZones'
import type { SetupStepProps } from './setupStep'

/**
 * Setup step 4: name the places in the order the train passes them and pick the stations the
 * trains run between. Track spot numbers are under Advanced.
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
        Give each place a name, like Bakery or Church, and pick the two
        stations. The train slows down in the place before a station by itself.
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
                  aria-label={`Name of place ${number}`}
                  aria-invalid={errors[`${path}.name`] ? true : undefined}
                  onChange={(event) =>
                    update(number - 1, { ...zone, name: event.target.value })
                  }
                />
                <Switch
                  label="Station"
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
      {errors.zones && <p className="zone-row-error">{errors.zones}</p>}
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
