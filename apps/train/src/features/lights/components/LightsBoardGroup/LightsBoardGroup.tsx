/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsStatus, LightsWled } from '@loconet-web-gateway/api'
import { Button, List, Row, SwitchRow } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import lightsErrors from '../../utils/lightsErrors'
import lightsState from '../../utils/lightsState'
import ControllerChoices from '../ControllerChoices'

export interface LightsBoardGroupProps {
  wled: LightsWled
  status: LightsStatus | null
  saving: boolean
  onChange: (wled: LightsWled) => void
  onSaveAddress: (address: string) => void
}

const ADDRESS_LENGTH = 63

/**
 * The WLED Light Controller that drives the buildings' LEDs: whether the gateway uses it, its address on the network
 * (kept here until Save, and pickable from the controllers found on the network), and whether the gateway is
 * connected to it, with its version and LED count once it is.
 */
export default function LightsBoardGroup({
  wled,
  status,
  saving,
  onChange,
  onSaveAddress,
}: LightsBoardGroupProps) {
  const [typed, setTyped] = useState<string | null>(null)
  const address = typed ?? wled.address
  const unsaved = typed !== null && typed.trim() !== wled.address
  const error = lightsErrors({ wled: { ...wled, address } }, null)[
    'wled.address'
  ]
  const board = status?.connected ? status.board : null
  const save = () => {
    onSaveAddress(address.trim())
    setTyped(null)
  }
  return (
    <List
      header="Light Controller"
      footer="The buildings’ LEDs run on a WLED Light Controller on the same Wi-Fi. Find it, or enter its name, such as wled-village.local, or its IP address, then Save."
    >
      <SwitchRow
        label="Enable"
        checked={wled.enabled}
        onCheckedChange={(enabled) => onChange({ ...wled, enabled })}
      />
      <Row
        label="Address"
        field
        detail={unsaved ? 'Not saved' : undefined}
        error={unsaved || typed === null ? error : undefined}
      >
        <input
          className="ui-row-input"
          data-align="end"
          value={address}
          maxLength={ADDRESS_LENGTH}
          placeholder="wled-village.local"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          inputMode="url"
          enterKeyHint="done"
          aria-invalid={error ? true : undefined}
          onChange={(event) => setTyped(event.target.value)}
        />
      </Row>
      {unsaved && (
        <Row>
          <div className="lights-address-actions">
            <Button variant="ghost" size="sm" onClick={() => setTyped(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={Boolean(error) || saving}
              onClick={save}
            >
              Save
            </Button>
          </div>
        </Row>
      )}
      <ControllerChoices address={address} onPick={setTyped} />
      <Row
        label="Status"
        detail={
          board ? `WLED ${board.version}, ${board.led_count} LEDs` : undefined
        }
        value={lightsState(wled.enabled, status)}
      />
    </List>
  )
}
