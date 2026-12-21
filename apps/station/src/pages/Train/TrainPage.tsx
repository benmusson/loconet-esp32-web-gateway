/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainZone } from '@loconet-web-gateway/api'
import { trainSettingsQuery } from '@loconet-web-gateway/common'
import { Alert, Button } from '@loconet-web-gateway/ui'
import { useQuery } from '@tanstack/react-query'

import EmptyPanel from '../../components/EmptyPanel'
import useZoneVisits from '../../features/train/hooks/useZoneVisits'
import useGateway from '../../hooks/useGateway'
import Timetable from './Timetable'
import TrainDriveCard from './TrainDriveCard'
import TrainOverview from './TrainOverview'
import ZoneTimeline from './ZoneTimeline'
import ZoneTrack from './ZoneTrack'
import './train.css'

const NO_ZONES: TrainZone[] = []

/**
 * The Christmas Train for power users: live state, the timetable, its zones with crossing times
 * and sensor hits, and its raw controls.
 */
export default function TrainPage() {
  const train = useGateway((state) => state.train)
  const settings = useQuery(trainSettingsQuery)
  const config = settings.data?.config ?? null
  const zones = config?.zones ?? NO_ZONES
  const visits = useZoneVisits(zones)

  if (!train) {
    return (
      <div className="page">
        <EmptyPanel icon="train" title="No train reported" />
      </div>
    )
  }

  return (
    <div className="page train-page">
      <TrainOverview train={train} config={config} />
      {settings.error && !config && (
        <Alert
          tone="danger"
          title="The train settings could not be loaded"
          actions={
            <Button
              size="sm"
              disabled={settings.isFetching}
              onClick={() => settings.refetch()}
            >
              Try again
            </Button>
          }
        >
          Zone names need them. {settings.error.message}
        </Alert>
      )}
      <Timetable train={train} zones={zones} />
      {config && <ZoneTrack train={train} zones={zones} />}
      <div className="train-columns">
        <ZoneTimeline visits={visits} zones={zones} />
        <TrainDriveCard train={train} config={config} />
      </div>
    </div>
  )
}
