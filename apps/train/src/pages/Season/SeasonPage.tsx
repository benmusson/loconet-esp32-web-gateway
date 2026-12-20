import type { TrainConfig } from '@loconet-gateway/api'

import GuestLock from '../../components/GuestLock'
import TestLap from '../../components/TestLap'
import useSettings from '../../hooks/useSettings'
import BackupRestore from './BackupRestore'
import PackingUp from './PackingUp'
import SeasonCard from './SeasonCard'
import ShowSwitch from './ShowSwitch'
import './season.css'

/**
 * The jobs of the season: getting the train ready in winter, packing it away after, and keeping
 * the settings safe for next year.
 */
export default function SeasonPage() {
  const config: TrainConfig | undefined = useSettings().data?.config
  if (!config) return null
  if (config.guest_mode) return <GuestLock config={config} />

  return (
    <div className="season">
      <header>
        <h1 className="page-title">The season</h1>
        <p className="page-intro">
          Getting the train ready each winter, and packing it away after.
        </p>
      </header>
      <SeasonCard
        icon="listChecks"
        title="Getting ready"
        description="Set the train on the track, switch everything on, then run a test lap to check every detector."
      >
        <TestLap config={config} />
        <ShowSwitch config={config} />
      </SeasonCard>
      <SeasonCard
        icon="package"
        title="Packing up"
        description="Before the train goes back in its box."
      >
        <PackingUp config={config} />
      </SeasonCard>
      <SeasonCard
        icon="upload"
        title="Restore from a backup"
        description="Bring back last year's settings from a backup file."
      >
        <BackupRestore />
      </SeasonCard>
    </div>
  )
}
