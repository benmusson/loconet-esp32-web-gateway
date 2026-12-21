/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText, gateway } from '@loconet-web-gateway/common'
import {
  Alert,
  Button,
  Card,
  Field,
  Input,
  useAsyncAction,
  useResource,
} from '@loconet-web-gateway/ui'
import { type FormEvent, useState } from 'react'
import { networkResource } from '../../store'

const HOSTNAME_PATTERN = '[a-z0-9][a-z0-9\\-]{0,31}'

/**
 * A form to change the Wi-Fi network and hostname. Saving restarts the gateway.
 */
export default function NetworkSettings() {
  const [ssid, setSsid] = useState('')
  const [password, setPassword] = useState('')
  const [hostname, setHostname] = useState('')
  const [saved, setSaved] = useState(false)
  const [filled, setFilled] = useState(false)
  const settings = useResource(networkResource)
  const save = useAsyncAction()

  if (settings.data && !filled) {
    setFilled(true)
    setSsid(settings.data.ssid)
    setHostname(settings.data.hostname)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!window.confirm('Save and restart the gateway?')) return
    await save.run(async () => {
      await gateway.setNetwork({
        ssid,
        password: password || undefined,
        hostname: hostname || undefined,
      })
      setSaved(true)
    })
  }

  return (
    <Card
      title="Wi-Fi"
      description="Saving restarts the gateway. If it cannot join the new network, it goes back to the old one."
    >
      <form className="settings-form" onSubmit={submit}>
        <Field label="Network name">
          <Input
            value={ssid}
            required
            maxLength={32}
            autoComplete="off"
            onChange={(event) => setSsid(event.target.value)}
          />
        </Field>
        <Field label="Password" hint="Leave empty to keep the saved password.">
          <Input
            type="password"
            value={password}
            maxLength={64}
            autoComplete="new-password"
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <Field
          label="Hostname"
          hint={`The gateway answers at ${hostname || 'its hostname'}.local.`}
        >
          <Input
            value={hostname}
            pattern={HOSTNAME_PATTERN}
            autoCapitalize="off"
            autoComplete="off"
            onChange={(event) => setHostname(event.target.value.toLowerCase())}
          />
        </Field>
        <div>
          <Button type="submit" variant="primary" disabled={save.busy || !ssid}>
            Save and restart
          </Button>
        </div>
        {saved && (
          <Alert tone="success" title="Saved. The gateway is restarting.">
            If you changed the network or hostname, open the gateway at its new
            address.
          </Alert>
        )}
        <ErrorText error={settings.error ?? save.error} />
      </form>
    </Card>
  )
}
