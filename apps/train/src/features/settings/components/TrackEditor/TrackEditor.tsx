/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig, TrainZone } from '@loconet-web-gateway/api'
import { Button, Card } from '@loconet-web-gateway/ui'
import { ZONE_LIMIT } from '../../../../utils/configLimits'
import numberedZones from '../../../../utils/numberedZones'
import replaceAt from '../../../../utils/replaceAt'
import type { ConfigErrors } from '../../../../utils/validateConfig'
import newZone from '../../utils/newZone'
import ZoneRow from '../ZoneRow'
import './trackEditor.css'

export interface TrackEditorProps {
  config: TrainConfig
  errors: ConfigErrors
  onChange: (config: TrainConfig) => void
}

/**
 * The zones of the loop in the order the train passes them going forward, one compact row each,
 * with the stations marked.
 */
export default function TrackEditor({
  config,
  errors,
  onChange,
}: TrackEditorProps) {
  const setZones = (zones: TrainZone[]) => onChange({ ...config, zones })
  return (
    <Card description="The zones in the order the train passes them going forward. Each has a track spot where the layout sees the train. Mark the stations: the train slows down in the zone before a station by itself, whichever way it is going.">
      <ol className="zone-list">
        {numberedZones(config.zones).map(({ zone, number }) => (
          <ZoneRow
            key={number}
            zone={zone}
            number={number}
            errors={errors}
            onChange={(next) =>
              setZones(replaceAt(config.zones, number - 1, next))
            }
          />
        ))}
      </ol>
      {errors.zones && <p className="zone-row-error">{errors.zones}</p>}
      <div className="zone-list-actions">
        {config.zones.length < ZONE_LIMIT && (
          <Button
            icon="plus"
            onClick={() => setZones([...config.zones, newZone(config.zones)])}
          >
            Add a zone
          </Button>
        )}
        {config.zones.length > 1 && (
          <Button
            variant="ghost"
            icon="trash"
            onClick={() => setZones(config.zones.slice(0, -1))}
          >
            Remove zone {config.zones.length}
          </Button>
        )}
      </div>
    </Card>
  )
}
