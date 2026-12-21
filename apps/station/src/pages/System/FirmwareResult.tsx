/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Alert } from '@loconet-web-gateway/ui'

import type { FirmwareUpdate } from '../../features/system/hooks/useFirmwareUpdate'
import useGateway from '../../hooks/useGateway'

/**
 * What became of an installed firmware image once the gateway restarted.
 */
export default function FirmwareResult({ update }: { update: FirmwareUpdate }) {
  const version = useGateway((state) => state.status?.firmware.version)

  if (update.phase === 'restarting') {
    return update.overdue ? (
      <Alert tone="warning" title="The gateway has not come back">
        It may have joined another network or need a power cycle. This page
        keeps trying.
      </Alert>
    ) : (
      <Alert title="Installed. The gateway is restarting.">
        This page reconnects by itself.
      </Alert>
    )
  }
  if (update.phase !== 'done') return null
  const { before, outcome } = update
  if (outcome === 'rolled_back') {
    return (
      <Alert tone="danger" title="The new firmware was not kept">
        The gateway went back to {before.version}. The log may say why.
      </Alert>
    )
  }
  if (outcome === 'verifying') {
    return (
      <Alert title={`Running ${version}. Checking it stays on the network.`}>
        The gateway keeps it after 15 seconds on the network.
      </Alert>
    )
  }
  return (
    <Alert tone="success" title={`Updated to ${version}`}>
      {version === before.version
        ? `The version number is the same as before (${before.version}).`
        : `Was ${before.version}.`}
    </Alert>
  )
}
