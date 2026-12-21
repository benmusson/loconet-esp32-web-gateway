/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { Button, useAsyncAction } from '@loconet-web-gateway/ui'

import { saveSettings } from '../../store'
import hoursText from '../../utils/hoursText'

/**
 * Whether the station keeps its opening hours, with a button to turn them on, for the start of
 * the season.
 */
export default function HoursSwitch({ config }: { config: TrainConfig }) {
  const { busy, error, run } = useAsyncAction()
  const { hours } = config
  return (
    <div className="season-step" data-done={hours.enabled || undefined}>
      <div>
        <strong>
          {hours.enabled ? 'Opening hours are on' : 'Turn on opening hours'}
        </strong>
        <p className="muted">
          {hours.enabled
            ? `${hoursText(hours)}. The trains start and finish by themselves.`
            : 'So the trains start and finish by themselves every day.'}
        </p>
      </div>
      {!hours.enabled && (
        <Button
          variant="primary"
          icon="calendar"
          disabled={busy}
          onClick={() =>
            run(() =>
              saveSettings({ ...config, hours: { ...hours, enabled: true } })
            )
          }
        >
          Turn on opening hours
        </Button>
      )}
      <ErrorText error={error} />
    </div>
  )
}
