/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The message to show for a thrown value.
 * @param error Anything thrown.
 */
export default function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
