/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A byte count in KB with one decimal, so every bar on the Performance page reads in the same unit.
 * @param bytes The count.
 */
export default function formatKilobytes(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`
}
