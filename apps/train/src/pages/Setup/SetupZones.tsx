import { Button, Card } from '@esp32-web/ui'
import type { TrainConfig } from '@loconet-gateway/api'

import ZoneBasics from '../../components/ZoneBasics'
import newZone from '../../utils/newZone'
import numberedZones from '../../utils/numberedZones'
import type { ConfigErrors } from '../../utils/validateConfig'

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
  return (
    <>
      <p className="setup-intro">
        Your loop is split into zones, each with a sensor that reports the
        train. Name them in the order the train passes them.
      </p>
      {numberedZones(config.zones).map(({ zone, number }) => (
        <Card key={number} title={`Zone ${number}`}>
          <ZoneBasics
            zone={zone}
            path={`zones.${number - 1}`}
            errors={errors}
            onChange={(next) =>
              onChange({
                ...config,
                zones: config.zones.map((current, at) =>
                  at === number - 1 ? next : current
                ),
              })
            }
          />
        </Card>
      ))}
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
