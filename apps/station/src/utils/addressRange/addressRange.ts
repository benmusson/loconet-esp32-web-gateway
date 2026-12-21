/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface AddressRange {
  min: number
  max: number
}

export const LOCO_ADDRESSES: AddressRange = { min: 0, max: 9999 }
export const SWITCH_ADDRESSES: AddressRange = { min: 1, max: 2048 }

/**
 * Whether a number is a whole address within a range, such as `LOCO_ADDRESSES`.
 * @param address The number.
 * @param range The lowest and highest valid address.
 */
export default function inAddressRange(
  address: number,
  range: AddressRange
): boolean {
  return (
    Number.isInteger(address) && address >= range.min && address <= range.max
  )
}
