import { Button, Input } from '@esp32-web/ui'
import type { TrainConfig, TrainZone } from '@loconet-gateway/api'

import newZone from '../../utils/newZone'
import numberedZones from '../../utils/numberedZones'
import type { ConfigErrors } from '../../utils/validateConfig'
import '../../components/TrackEditor/trackEditor.css'

export interface SetupStepProps {
  config: TrainConfig
  errors: ConfigErrors
  onChange: (config: TrainConfig) => void
}

const ZONE_LIMIT = 8

/**
 * Setup step 1: name each zone in the order the train passes them, with its sensor address.
 */
export default function SetupZones({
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
        The loop is split into zones, each with a detector that sees the train.
        Name them in the order the train passes them, with each detector's
        sensor address.
      </p>
      <ol className="zone-list">
        {numberedZones(config.zones).map(({ zone, number }) => {
          const path = `zones.${number - 1}`
          const problem = errors[`${path}.name`] ?? errors[`${path}.sensor`]
          return (
            <li key={number} className="zone-row">
              <div className="zone-row-main zone-row-main-basic">
                <span className="zone-row-number" aria-hidden>
                  {number}
                </span>
                <Input
                  value={zone.name}
                  maxLength={23}
                  aria-label={`Zone ${number} name`}
                  aria-invalid={errors[`${path}.name`] ? true : undefined}
                  onChange={(event) =>
                    update(number - 1, { ...zone, name: event.target.value })
                  }
                />
                <Input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={2048}
                  value={Number.isNaN(zone.sensor) ? '' : zone.sensor}
                  aria-label={`Zone ${number} sensor address`}
                  aria-invalid={errors[`${path}.sensor`] ? true : undefined}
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
              </div>
              {problem && (
                <p className="zone-row-error" role="alert">
                  {problem}
                </p>
              )}
            </li>
          )
        })}
      </ol>
      <div className="setup-row">
        {config.zones.length < ZONE_LIMIT && (
          <Button
            icon="plus"
            onClick={() =>
              onChange({
                ...config,
                zones: [...config.zones, newZone(config.zones)],
              })
            }
          >
            Add zone
          </Button>
        )}
        {config.zones.length > 1 && (
          <Button
            variant="ghost"
            icon="trash"
            onClick={() =>
              onChange({ ...config, zones: config.zones.slice(0, -1) })
            }
          >
            Remove zone {config.zones.length}
          </Button>
        )}
      </div>
    </>
  )
}
