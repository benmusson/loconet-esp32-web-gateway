/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TransmitResult } from '../../store'

const transmitLabels: Record<TransmitResult, string> = {
  ok: 'Sent',
  bus_busy: 'Bus busy',
  no_echo: 'No echo',
  disconnected: 'Not connected',
  cancelled: 'Cancelled',
}

/**
 * A short label for the result of a message the gateway sent.
 * @param result The transmit result.
 */
export default function transmitLabel(result: TransmitResult): string {
  return transmitLabels[result]
}
