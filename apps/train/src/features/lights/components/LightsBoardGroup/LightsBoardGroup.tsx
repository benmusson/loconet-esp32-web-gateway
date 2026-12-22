/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsStatus, LightsWled } from '@loconet-web-gateway/api'
import { FieldRow, List, StatusRow, SwitchRow } from '@loconet-web-gateway/ui'

import PendingActions from '../../../../components/PendingActions'
import usePendingChanges from '../../../../hooks/usePendingChanges'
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
  const typed = usePendingChanges(wled.address, (a, b) => a.trim() === b.trim())
  const address = typed.value
  const error = lightsErrors({ wled: { ...wled, address } }, null)[
    'wled.address'
  ]
  const board = status?.connected ? status.board : null
  const save = () => {
    onSaveAddress(address.trim())
    typed.discard()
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
      <FieldRow label="Address" error={error}>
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
          onChange={(event) => typed.change(event.target.value)}
        />
      </FieldRow>
      {typed.pending && (
        <StatusRow>
          <PendingActions
            pending
            saving={saving}
            disabled={Boolean(error)}
            onSave={save}
            onDiscard={typed.discard}
          />
        </StatusRow>
      )}
      <ControllerChoices address={address} onPick={typed.change} />
      <StatusRow
        label="Status"
        detail={
          board ? `WLED ${board.version}, ${board.led_count} LEDs` : undefined
        }
        value={lightsState(wled.enabled, status)}
      />
    </List>
  )
}
