/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { GatewayClock, TimeSettings } from '@loconet-web-gateway/api'
import { rules, schemaErrors } from '@loconet-web-gateway/api/rules'
import { ErrorText, gateway, timeQuery } from '@loconet-web-gateway/common'
import {
  ActionRow,
  List,
  StatusRow,
  SwitchRow,
  schemaInputProps,
  TextFieldRow,
} from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'

import { saveInto } from '../../../../store'
import schemaMessage from '../../../../utils/schemaMessage'
import useGatewayClock from '../../hooks/useGatewayClock'
import clockReading from '../../utils/clockReading'

const SERVER = rules.TimeSettings.properties.server
const DEFAULT_SERVER = String(SERVER.default)
const SERVER_TEXT = 'Use letters, digits, dots and dashes.'
const SERVER_WORDS = { empty: SERVER_TEXT, pattern: SERVER_TEXT }

function serverMessage(server: string): string | undefined {
  const [error] = schemaErrors(SERVER, server)
  return error && schemaMessage(error, SERVER_WORDS)
}

/**
 * The gateway's clock: its time and how it was set, a button to set it to this phone's time, and
 * whether it follows a network time server, and which, the built-in one showing as a default that typing replaces.
 * Changes here take effect at once.
 */
export default function ClockDetail() {
  const clock = useGatewayClock()
  const action = useMutation({
    mutationFn: saveInto(timeQuery, (change: () => Promise<GatewayClock>) =>
      change()
    ),
  })
  const [server, setServer] = useState<string | null>(null)
  if (!clock.data) return <ErrorText error={clock.error} />
  const { settings } = clock.data
  const reading = clockReading(clock.data)
  const preset = settings.server === DEFAULT_SERVER
  const typed = server ?? (preset ? '' : settings.server)
  const serverError = server === null ? undefined : serverMessage(typed.trim())

  const apply = (change: () => Promise<GatewayClock>) => action.mutate(change)
  const save = (next: TimeSettings) =>
    apply(() => gateway.setTimeSettings(next))
  const commitServer = () => {
    setServer(null)
    const trimmed = typed.trim()
    if (server === null || serverError || trimmed === settings.server) return
    save({ ...settings, server: trimmed })
  }

  return (
    <>
      <ErrorText error={action.error} />
      <List header="Gateway clock">
        <StatusRow label="Time" value={reading.time} />
        <StatusRow label="Set from" value={reading.source} />
        <ActionRow
          label="Set to this phone’s time"
          disabled={action.isPending}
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
          disabled={action.isPending}
          onCheckedChange={(network) => save({ ...settings, network })}
        />
        {settings.network && (
          <TextFieldRow
            label="Server"
            kind="address"
            error={serverError}
            value={typed}
            {...schemaInputProps(SERVER)}
            placeholder={preset ? DEFAULT_SERVER : 'pool.ntp.org'}
            onChange={setServer}
            onCommit={commitServer}
          />
        )}
      </List>
    </>
  )
}
