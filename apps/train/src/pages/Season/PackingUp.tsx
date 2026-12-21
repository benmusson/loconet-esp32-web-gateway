/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { List, Row, useAsyncAction } from '@loconet-web-gateway/ui'

import CheckMark from '../../components/CheckMark'
import downloadBackup from '../../features/season/utils/downloadBackup'
import isParked from '../../features/season/utils/isParked'
import packedUp from '../../features/season/utils/packedUp'
import useTrain from '../../hooks/useTrain'
import { finishTimetable, saveSettings } from '../../store'

export interface PackingUpProps {
  config: TrainConfig
  backedUp: boolean
  onBackedUp: () => void
}

/**
 * The checklist for packing up: park the train at a station, turn the opening hours off, and
 * keep a backup for next year. Tapping a step does it, and it ticks once done.
 */
export default function PackingUp({
  config,
  backedUp,
  onBackedUp,
}: PackingUpProps) {
  const train = useTrain((state) => state.train)
  const { busy, error, run } = useAsyncAction()
  const parked = train !== null && isParked(train, config)
  const finishing = train?.finishing === true
  const allDone = parked && !config.hours.enabled && backedUp

  return (
    <>
      <List
        header="Packing up"
        footer={
          allDone
            ? 'Everything is packed away. Keep the backup file somewhere safe. See you next Christmas.'
            : 'Before the train goes back in its box. Tap each step to do it.'
        }
      >
        <Row
          leading={<CheckMark done={parked} number={1} />}
          label="Park the train at a station"
          detail={
            finishing
              ? 'On its way to the station now.'
              : parked
                ? 'Parked and resting.'
                : 'It runs on to the next station and stops there.'
          }
          disabled={busy || parked || finishing}
          onClick={() => run(finishTimetable)}
        />
        <Row
          leading={<CheckMark done={!config.hours.enabled} number={2} />}
          label="Turn off the opening hours"
          detail="So the train stays still until next year."
          disabled={busy || !config.hours.enabled}
          onClick={() => run(() => saveSettings(packedUp(config)))}
        />
        <Row
          leading={<CheckMark done={backedUp} number={3} />}
          label="Keep a backup for next year"
          detail="A small file with all the settings."
          onClick={() => {
            downloadBackup(config)
            onBackedUp()
          }}
        />
      </List>
      <ErrorText error={error} />
    </>
  )
}
