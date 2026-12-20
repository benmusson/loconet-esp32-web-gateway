import { Card, Toggle } from '@esp32-web/ui'

import numberedZones from '../../utils/numberedZones'
import type { SetupStepProps } from './SetupZones'

/**
 * Setup step 2: pick the zones where the train stops to let people get on.
 */
export default function SetupStations({ config, onChange }: SetupStepProps) {
  return (
    <>
      <p className="setup-intro">
        Pick the stations. The train slows down, stops and waits at each one.
      </p>
      <Card>
        <div className="setup-stations">
          {numberedZones(config.zones).map(({ zone, number }) => (
            <Toggle
              key={number}
              size="lg"
              pressed={zone.station}
              onPressedChange={(station) =>
                onChange({
                  ...config,
                  zones: config.zones.map((current, at) =>
                    at === number - 1 ? { ...current, station } : current
                  ),
                })
              }
            >
              {zone.name}
            </Toggle>
          ))}
        </div>
      </Card>
    </>
  )
}
