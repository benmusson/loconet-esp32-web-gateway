/* SPDX-License-Identifier: GPL-3.0-or-later */

import { rules } from '@loconet-web-gateway/api/rules'
import { ErrorText, gateway, networkQuery } from '@loconet-web-gateway/common'
import {
  Alert,
  Button,
  Card,
  Field,
  Input,
  schemaInputProps,
} from '@loconet-web-gateway/ui'
import { useMutation, useQuery } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'

const {
  ssid: SSID,
  password: PASSWORD,
  hostname: HOSTNAME,
} = rules.NetworkUpdate.properties

/**
 * A form to change the Wi-Fi network and hostname. Saving restarts the gateway.
 */
export default function NetworkSettings() {
  const [ssid, setSsid] = useState('')
  const [password, setPassword] = useState('')
  const [hostname, setHostname] = useState('')
  const [saved, setSaved] = useState(false)
  const [filled, setFilled] = useState(false)
  const settings = useQuery(networkQuery)
  const save = useMutation({
    mutationFn: () =>
      gateway.setNetwork({
        ssid,
        password: password || undefined,
        hostname: hostname || undefined,
      }),
    onSuccess: () => setSaved(true),
  })

  if (settings.data && !filled) {
    setFilled(true)
    setSsid(settings.data.ssid)
    setHostname(settings.data.hostname)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!window.confirm('Save and restart the gateway?')) return
    save.mutate()
  }

  return (
    <Card
      title="Wi-Fi"
      description="Saving restarts the gateway. If it cannot join the new network, it goes back to the old one."
    >
      <form className="settings-form" onSubmit={submit}>
        <Field label="Network name">
          <Input
            {...schemaInputProps(SSID)}
            value={ssid}
            autoComplete="off"
            onChange={(event) => setSsid(event.target.value)}
          />
        </Field>
        <Field label="Password" hint="Leave empty to keep the saved password.">
          <Input
            type="password"
            {...schemaInputProps(PASSWORD)}
            value={password}
            autoComplete="new-password"
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <Field
          label="Hostname"
          hint={`The gateway answers at ${hostname || 'its hostname'}.local.`}
        >
          <Input
            {...schemaInputProps(HOSTNAME)}
            value={hostname}
            autoCapitalize="off"
            autoComplete="off"
            onChange={(event) => setHostname(event.target.value.toLowerCase())}
          />
        </Field>
        <div>
          <Button
            type="submit"
            variant="primary"
            disabled={save.isPending || !ssid}
          >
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
