import { Input, Switch } from '@esp32-web/ui'
import type { TrainZone } from '@loconet-gateway/api'

import type { ConfigErrors } from '../../utils/validateConfig'
import NumberField from '../NumberField'

export interface ZoneRowProps {
  zone: TrainZone
  number: number
  errors: ConfigErrors
  onChange: (zone: TrainZone) => void
}

const TIMING_FIELDS = ['approach_speed', 'stop_delay_s', 'dwell_s', 'timeout_s']

/**
 * One stop in a compact row: number, name, track spot and a "Stops here" switch, with its
 * timings folded under "Timing".
 */
export default function ZoneRow({
  zone,
  number,
  errors,
  onChange,
}: ZoneRowProps) {
  const path = `zones.${number - 1}`
  const error = (field: string) => errors[`${path}.${field}`]
  const timingError = TIMING_FIELDS.some((field) => error(field))
  return (
    <li className="zone-row" data-station={zone.station || undefined}>
      <div className="zone-row-main">
        <span className="zone-row-number" aria-hidden>
          {number}
        </span>
        <div className="zone-row-name">
          <span className="zone-row-caption" aria-hidden>
            Name
          </span>
          <Input
            value={zone.name}
            maxLength={23}
            aria-label={`Name of stop ${number}`}
            aria-invalid={error('name') ? true : undefined}
            onChange={(event) =>
              onChange({ ...zone, name: event.target.value })
            }
          />
        </div>
        <div className="zone-row-sensor">
          <span className="zone-row-caption" aria-hidden>
            Track spot
          </span>
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            max={2048}
            value={Number.isNaN(zone.sensor) ? '' : zone.sensor}
            aria-label={`Track spot of stop ${number}`}
            aria-invalid={error('sensor') ? true : undefined}
            onChange={(event) =>
              onChange({
                ...zone,
                sensor:
                  event.target.value === ''
                    ? Number.NaN
                    : Number(event.target.value),
              })
            }
          />
        </div>
        <Switch
          label="Stops here"
          checked={zone.station}
          onCheckedChange={(station) => onChange({ ...zone, station })}
        />
      </div>
      {(error('name') || error('sensor')) && (
        <p className="zone-row-error" role="alert">
          {error('name') ?? error('sensor')}
        </p>
      )}
      <details className="zone-row-timing" open={timingError || undefined}>
        <summary>Timing</summary>
        <div className="field-row">
          {zone.station && (
            <>
              <NumberField
                label="Arrival speed"
                value={zone.approach_speed}
                min={0}
                max={126}
                error={error('approach_speed')}
                onValueChange={(approach_speed) =>
                  onChange({ ...zone, approach_speed })
                }
              />
              <NumberField
                label="Seconds before stopping"
                value={zone.stop_delay_s}
                min={0}
                max={600}
                error={error('stop_delay_s')}
                onValueChange={(stop_delay_s) =>
                  onChange({ ...zone, stop_delay_s })
                }
              />
              <NumberField
                label="Seconds at the platform"
                value={zone.dwell_s}
                min={0}
                max={3600}
                error={error('dwell_s')}
                onValueChange={(dwell_s) => onChange({ ...zone, dwell_s })}
              />
            </>
          )}
          <NumberField
            label="Seconds to reach the next stop"
            hint="Longer than this and the train is stopped."
            value={zone.timeout_s}
            min={5}
            max={600}
            error={error('timeout_s')}
            onValueChange={(timeout_s) => onChange({ ...zone, timeout_s })}
          />
        </div>
      </details>
    </li>
  )
}
