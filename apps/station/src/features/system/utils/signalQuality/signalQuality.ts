/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface SignalQuality {
  label: string
  fraction: number
  tone: 'success' | 'warning' | 'danger'
}

/**
 * How good a Wi-Fi signal is, in words and as a fraction from 0 to 1 for a meter.
 * @param rssi Signal strength in dBm.
 */
export default function signalQuality(rssi: number): SignalQuality {
  const fraction = Math.min(1, Math.max(0, (rssi + 90) / 60))
  if (rssi >= -55) return { label: 'Excellent', fraction, tone: 'success' }
  if (rssi >= -67) return { label: 'Good', fraction, tone: 'success' }
  if (rssi >= -75) return { label: 'Fair', fraction, tone: 'warning' }
  return { label: 'Weak', fraction, tone: 'danger' }
}
