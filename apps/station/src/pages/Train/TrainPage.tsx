import { Alert, Button, useResource } from '@esp32-web/ui'
import type { TrainZone } from '@loconet-gateway/api'

import EmptyPanel from '../../components/EmptyPanel'
import useGateway from '../../hooks/useGateway'
import useTrainTimings from '../../hooks/useTrainTimings'
import { trainSettingsResource } from '../../store'
import LapTimes from './LapTimes'
import TrainDriveCard from './TrainDriveCard'
import TrainOverview from './TrainOverview'
import ZoneTimeline from './ZoneTimeline'
import ZoneTrack from './ZoneTrack'
import './train.css'

const NO_ZONES: TrainZone[] = []

/**
 * The Christmas train for power users: live state, its zones with timings and sensor hits, laps,
 * and its raw controls.
 */
export default function TrainPage() {
  const train = useGateway((state) => state.train)
  const settings = useResource(trainSettingsResource)
  const config = settings.data?.config ?? null
  const timings = useTrainTimings(config?.zones ?? NO_ZONES)

  if (!train) {
    return (
      <div className="page">
        <EmptyPanel icon="train" title="No train reported" />
      </div>
    )
  }

  return (
    <div className="page train-page">
      <TrainOverview train={train} config={config} laps={timings.laps} />
      {settings.error && !config && (
        <Alert
          tone="danger"
          title="The train settings could not be loaded"
          actions={
            <Button
              size="sm"
              disabled={settings.loading}
              onClick={() => trainSettingsResource.reload()}
            >
              Try again
            </Button>
          }
        >
          Zone names and timings need them. {settings.error}
        </Alert>
      )}
      {config && (
        <ZoneTrack
          train={train}
          zones={config.zones}
          stats={timings.stats}
          fromGateway={timings.fromGateway}
        />
      )}
      <div className="train-columns">
        <ZoneTimeline
          visits={timings.visits}
          stats={timings.stats}
          zones={config?.zones ?? NO_ZONES}
        />
        <div className="train-side">
          <TrainDriveCard train={train} config={config} />
          <LapTimes laps={timings.laps} train={train} />
        </div>
      </div>
    </div>
  )
}
