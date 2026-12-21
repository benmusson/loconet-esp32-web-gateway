/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * An opcode in hex, such as `0xB0`.
 * @param opcode The opcode byte.
 */
export default function formatOpcode(opcode: number): string {
  return `0x${opcode.toString(16).toUpperCase().padStart(2, '0')}`
}
