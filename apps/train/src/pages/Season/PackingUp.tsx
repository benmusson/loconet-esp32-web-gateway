import { Alert, Button, Icon, useAsyncAction } from '@esp32-web/ui'
import type { TrainConfig } from '@loconet-gateway/api'
import { ErrorText } from '@loconet-gateway/common'
import { useState } from 'react'

import useTrain from '../../hooks/useTrain'
import { finishTimetable, saveSettings } from '../../store'
import backupFile from '../../utils/backupFile'
import isParked from '../../utils/isParked'
import packedUp from '../../utils/packedUp'

function download(config: TrainConfig) {
  const file = backupFile(config, new Date())
  const url = URL.createObjectURL(
    new Blob([file.text], { type: 'application/json' })
  )
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * The three steps of packing up: park the train at a station, turn the opening hours off, and keep
 * a backup of the settings for next year. Each shows a tick once done.
 */
export default function PackingUp({ config }: { config: TrainConfig }) {
  const train = useTrain((state) => state.train)
  const [backedUp, setBackedUp] = useState(false)
  const { busy, error, run } = useAsyncAction()
  const parked = train !== null && isParked(train, config)
  const steps = [
    {
      done: parked,
      title: 'Park the train at a station',
      detail: train?.finishing
        ? 'On its way to the station now.'
        : parked
          ? 'Parked and resting.'
          : 'It runs on to the next station and stops there.',
      action: (
        <Button
          icon="flag"
          disabled={busy || parked || train?.finishing}
          onClick={() => run(finishTimetable)}
        >
          Finish at a station
        </Button>
      ),
    },
    {
      done: !config.hours.enabled,
      title: 'Turn off the opening hours',
      detail: 'So the train stays still until next year.',
      action: (
        <Button
          icon="calendar"
          disabled={busy || !config.hours.enabled}
          onClick={() => run(() => saveSettings(packedUp(config)))}
        >
          Turn it off
        </Button>
      ),
    },
    {
      done: backedUp,
      title: 'Keep a backup for next year',
      detail: 'A small file with the zones, stations, timetable and hours.',
      action: (
        <Button
          icon="download"
          onClick={() => {
            download(config)
            setBackedUp(true)
          }}
        >
          Download backup
        </Button>
      ),
    },
  ]

  return (
    <>
      <ol className="season-steps">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="season-step"
            data-done={step.done || undefined}
          >
            <span className="season-step-mark" aria-hidden>
              {step.done ? <Icon name="check" size={16} /> : index + 1}
            </span>
            <div>
              <strong>{step.title}</strong>
              <p className="muted">{step.detail}</p>
            </div>
            {step.action}
          </li>
        ))}
      </ol>
      {steps.every((step) => step.done) && (
        <Alert tone="success" title="See you next Christmas">
          Everything is packed away. Keep the backup file somewhere safe.
        </Alert>
      )}
      <ErrorText error={error} />
    </>
  )
}
