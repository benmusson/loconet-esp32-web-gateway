/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { Button, Card, useAsyncAction } from '@loconet-web-gateway/ui'

import { saveSettings } from '../../store'

/**
 * What the Settings page shows while guest mode is on: a deliberate way to turn it off.
 */
export default function GuestLock({ config }: { config: TrainConfig }) {
  const { busy, error, run } = useAsyncAction()
  return (
    <Card
      title="Settings are locked"
      description="Guest mode is on, so visitors can start and stop the trains but not change the settings. Turn it off here to change the settings, and turn it back on in Settings, Guests."
    >
      <div>
        <Button
          variant="primary"
          disabled={busy}
          onClick={() =>
            run(() => saveSettings({ ...config, guest_mode: false }))
          }
        >
          Turn off guest mode
        </Button>
      </div>
      <ErrorText error={error} />
    </Card>
  )
}
