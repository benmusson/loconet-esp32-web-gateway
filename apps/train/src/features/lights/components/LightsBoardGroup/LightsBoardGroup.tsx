/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsStatus, LightsWled } from '@loconet-web-gateway/api'
import { List, Row, SwitchRow } from '@loconet-web-gateway/ui'
import type { LightsErrors } from '../../utils/lightsRules'
import lightsState from '../../utils/lightsState'

export interface LightsBoardGroupProps {
  wled: LightsWled
  status: LightsStatus | null
  errors: LightsErrors
  onChange: (wled: LightsWled) => void
}

const ADDRESS_LENGTH = 63

/**
 * The WLED board that drives the houses' LEDs: whether the gateway uses it, its name or address on the network, and
 * whether the gateway is connected to it, with its version and LED count once it is.
 */
export default function LightsBoardGroup({
  wled,
  status,
  errors,
  onChange,
}: LightsBoardGroupProps) {
  const board = status?.connected ? status.board : null
  return (
    <List
      header="Lights board"
      footer="The houses’ LEDs run on a WLED board on the same Wi-Fi. Enter its name, such as wled-village.local, or its IP address."
    >
      <SwitchRow
        label="Use the lights board"
        checked={wled.enabled}
        onCheckedChange={(enabled) => onChange({ ...wled, enabled })}
      />
      <Row label="Address" field error={errors['wled.address']}>
        <input
          className="ui-row-input"
          data-align="end"
          value={wled.address}
          maxLength={ADDRESS_LENGTH}
          placeholder="wled-village.local"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          inputMode="url"
          enterKeyHint="done"
          aria-invalid={errors['wled.address'] ? true : undefined}
          onChange={(event) =>
            onChange({ ...wled, address: event.target.value })
          }
        />
      </Row>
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
