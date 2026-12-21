/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

/** Which page of the settings to show. */
export type SettingsView =
  | { page: 'root' }
  | { page: 'timetable' }
  | { page: 'lap' }
  | { page: 'place'; number: number }
  | { page: 'button'; number: number }
  | { page: 'clock' }

/**
 * The settings page a path names, such as `places/2` for the second place or `lap` for the test lap, or the first page for
 * a path that names nothing there is.
 * @param path The parts of the path after `settings`.
 * @param config The settings being edited.
 */
export default function settingsView(
  path: readonly string[],
  config: TrainConfig
): SettingsView {
  const [section, id] = path
  if (path.length === 1 && section === 'timetable') return { page: 'timetable' }
  if (path.length === 1 && section === 'lap') return { page: 'lap' }
  if (path.length === 1 && section === 'clock') return { page: 'clock' }
  const number = Number(id)
  const within = (count: number) =>
    path.length === 2 &&
    Number.isInteger(number) &&
    number >= 1 &&
    number <= count
  if (section === 'places' && within(config.zones.length)) {
    return { page: 'place', number }
  }
  if (section === 'buttons' && within(config.train.functions.length)) {
    return { page: 'button', number }
  }
  return { page: 'root' }
}
