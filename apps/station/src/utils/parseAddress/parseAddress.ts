/* SPDX-License-Identifier: GPL-3.0-or-later */
import inAddressRange, { type AddressRange } from '../addressRange'

/**
 * A whole-number address typed by the user, or null when it is not one in range.
 * @param text The typed text.
 * @param range The lowest and highest valid address.
 */
export default function parseAddress(
  text: string,
  range: AddressRange
): number | null {
  if (!/^\s*\d+\s*$/.test(text)) return null
  const address = Number(text)
  return inAddressRange(address, range) ? address : null
}
