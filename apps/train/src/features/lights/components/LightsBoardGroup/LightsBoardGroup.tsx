/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsStatus, LightsWled } from '@loconet-web-gateway/api'
import { defaults, rules } from '@loconet-web-gateway/api/rules'
import {
  List,
  StatusRow,
  SwitchRow,
  schemaInputProps,
  TextFieldRow,
} from '@loconet-web-gateway/ui'

import PendingActions from '../../../../components/PendingActions'
import usePendingChanges from '../../../../hooks/usePendingChanges'
import lightsErrors from '../../utils/lightsErrors'
import lightsState from '../../utils/lightsState'
import ControllerChoices from '../ControllerChoices'

export interface LightsBoardGroupProps {
  wled: LightsWled
  chosen: boolean
  status: LightsStatus | null
  saving: boolean
  onChange: (wled: LightsWled) => void
  onSaveAddress: (address: string) => void
}

const ADDRESS = schemaInputProps(
  rules.LightsConfig.properties.wled.properties.address
)
const DEFAULTS = defaults.LightsConfig

/**
 * The WLED Light Controller that drives the buildings' LEDs: whether the gateway uses it, its address on the network
 * (kept here until Save, and pickable from the controllers found on the network), and whether the gateway is
 * connected to it, with its version and LED count once it is. An address nobody has chosen yet shows as a default
 * that typing replaces.
 */
export default function LightsBoardGroup({
  wled,
  chosen,
  status,
  saving,
  onChange,
  onSaveAddress,
}: LightsBoardGroupProps) {
  const typed = usePendingChanges(wled.address, (a, b) =>
    chosen ? a.trim() === b.trim() : false
  )
  const address = typed.pending || chosen ? typed.value : ''
  const error = lightsErrors(
    { ...DEFAULTS, wled: { ...wled, address: typed.value } },
    null
  )['wled.address']
  const board = status?.connected ? status.board : null
  const save = () => {
    onSaveAddress(typed.value.trim())
    typed.discard()
  }
  return (
    <List
      header="Light Controller"
      footer="The buildings’ LEDs run on a WLED Light Controller on the same Wi-Fi. Find it, or type its name or IP address, with :port when it isn’t 80, then Save."
    >
      <SwitchRow
        label="Enable"
        checked={wled.enabled}
        onCheckedChange={(enabled) => onChange({ ...wled, enabled })}
      />
      <TextFieldRow
        label="Address"
        kind="address"
        error={error}
        value={address}
        maxLength={ADDRESS.maxLength}
        placeholder={
          chosen || typed.pending
            ? 'wled-village.local or 192.168.1.50'
            : wled.address || 'wled-village.local or 192.168.1.50'
        }
        onChange={typed.change}
      />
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
      <ControllerChoices
        address={typed.pending || chosen ? address : wled.address}
        onPick={typed.change}
      />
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
