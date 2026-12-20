import { Button, useAsyncAction } from '@esp32-web/ui'
import type { TrainConfig } from '@loconet-gateway/api'
import { ErrorText } from '@loconet-gateway/common'

import { saveSettings } from '../../store'
import showTimesText from '../../utils/showTimesText'

/**
 * The daily show's state and a button to turn it on, for the start of the season.
 */
export default function ShowSwitch({ config }: { config: TrainConfig }) {
  const { busy, error, run } = useAsyncAction()
  const { schedule } = config
  return (
    <div className="season-step" data-done={schedule.enabled || undefined}>
      <div>
        <strong>
          {schedule.enabled ? 'The daily show is on' : 'Turn the daily show on'}
        </strong>
        <p className="muted">
          {schedule.enabled
            ? `${showTimesText(schedule)}. It starts and finishes by itself.`
            : 'So the show starts and finishes by itself every evening.'}
        </p>
      </div>
      {!schedule.enabled && (
        <Button
          variant="primary"
          icon="calendar"
          disabled={busy}
          onClick={() =>
            run(() =>
              saveSettings({
                ...config,
                schedule: { ...schedule, enabled: true },
              })
            )
          }
        >
          Turn on the daily show
        </Button>
      )}
      <ErrorText error={error} />
    </div>
  )
}
