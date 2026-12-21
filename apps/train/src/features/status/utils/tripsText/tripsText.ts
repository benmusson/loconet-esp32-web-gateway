/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The trips run so far in words, such as `No trips yet` or `12 trips so far`.
 * @param trips Timetable trips completed since the gateway started.
 */
export default function tripsText(trips: number): string {
  if (trips === 0) return 'No trips yet'
  return `${trips} ${trips === 1 ? 'trip' : 'trips'} so far`
}
