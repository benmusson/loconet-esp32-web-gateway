import { Card, Checkbox } from '@esp32-web/ui'
import type { TrainZone } from '@loconet-gateway/api'

import type { ConfigErrors } from '../../utils/validateConfig'
import NumberField from '../NumberField'
import ZoneBasics from '../ZoneBasics'

export interface ZoneEditorProps {
  zone: TrainZone
  number: number
  errors: ConfigErrors
  onChange: (zone: TrainZone) => void
}

/**
 * All settings of one zone. Station timings show only for stations.
 */
export default function ZoneEditor({
  zone,
  number,
  errors,
  onChange,
}: ZoneEditorProps) {
  const path = `zones.${number - 1}`
  const error = (field: string) => errors[`${path}.${field}`]
  return (
    <Card title={`Zone ${number}`}>
      <ZoneBasics zone={zone} path={path} errors={errors} onChange={onChange} />
      <Checkbox
        label="Station: the train stops here"
        checked={zone.station}
        onCheckedChange={(station) => onChange({ ...zone, station })}
      />
      {zone.station && (
        <div className="field-row">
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
            label="Seconds waiting"
            value={zone.dwell_s}
            min={0}
            max={3600}
            error={error('dwell_s')}
            onValueChange={(dwell_s) => onChange({ ...zone, dwell_s })}
          />
        </div>
      )}
      <NumberField
        label="Seconds to reach the next zone"
        hint="If the train takes longer, it is stopped."
        value={zone.timeout_s}
        min={5}
        max={600}
        error={error('timeout_s')}
        onValueChange={(timeout_s) => onChange({ ...zone, timeout_s })}
      />
    </Card>
  )
}
