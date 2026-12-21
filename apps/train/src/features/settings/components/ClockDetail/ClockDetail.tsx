/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { GatewayClock, TimeSettings } from '@loconet-web-gateway/api'
import { ErrorText, gateway } from '@loconet-web-gateway/common'
import { List, Row, SwitchRow, useAsyncAction } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import { clockResource } from '../../../../store'
import useGatewayClock from '../../hooks/useGatewayClock'
import clockReading from '../../utils/clockReading'

const SERVER = /^[A-Za-z0-9.-]{1,63}$/

/**
 * The gateway's clock: its time and how it was set, a button to set it to this phone's time, and
 * whether it follows a network time server, and which. Changes here take effect at once.
 */
export default function ClockDetail() {
  const clock = useGatewayClock()
  const action = useAsyncAction()
  const [server, setServer] = useState<string | null>(null)
  if (!clock.data) return <ErrorText error={clock.error} />
  const { settings } = clock.data
  const reading = clockReading(clock.data)
  const typed = server ?? settings.server
  const serverError = SERVER.test(typed.trim())
    ? undefined
    : 'Use letters, digits, dots and dashes.'

  const apply = (change: () => Promise<GatewayClock>) =>
    action.run(async () => clockResource.set(await change()))
  const save = (next: TimeSettings) =>
    apply(() => gateway.setTimeSettings(next))
  const commitServer = () => {
    setServer(null)
    const trimmed = typed.trim()
    if (serverError || trimmed === settings.server) return
    save({ ...settings, server: trimmed })
  }

  return (
    <>
      <ErrorText error={action.error} />
      <List
        header="Gateway clock"
        footer="Times are in the time zone of the opening hours."
      >
        <Row label="Time" value={reading.time} />
        <Row label="Set from" value={reading.source} />
        <Row
          label="Set to this phone’s time"
          tone="accent"
          disabled={action.busy}
          onClick={() => apply(() => gateway.setTime({ unix_ms: Date.now() }))}
        />
      </List>
      <List
        header="Network time"
        footer="The gateway sets its clock from a time server on the internet. Without internet, such as on the gateway’s own Wi-Fi, set it from this phone."
      >
        <SwitchRow
          label="Use network time"
          checked={settings.network}
          disabled={action.busy}
          onCheckedChange={(network) => save({ ...settings, network })}
        />
        {settings.network && (
          <Row
            label="Server"
            field
            error={server === null ? undefined : serverError}
          >
            <input
              className="ui-row-input"
              data-align="end"
              value={typed}
              maxLength={63}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              inputMode="url"
              enterKeyHint="done"
              aria-invalid={server !== null && serverError ? true : undefined}
              onChange={(event) => setServer(event.target.value)}
              onBlur={commitServer}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
            />
          </Row>
        )}
      </List>
    </>
  )
}
