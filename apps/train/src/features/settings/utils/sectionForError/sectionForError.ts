/* SPDX-License-Identifier: GPL-3.0-or-later */
export type SettingsSection =
  'track' | 'timetable' | 'train' | 'buttons' | 'hours' | 'guests'

const byPrefix: [string, SettingsSection][] = [
  ['zones', 'track'],
  ['timetable', 'timetable'],
  ['functions', 'buttons'],
  ['hours', 'hours'],
]

/**
 * The settings section that holds a field, for jumping to the first problem.
 * @param path A field path from `validateConfig`, such as `zones.2.sensor`.
 */
export default function sectionForError(path: string): SettingsSection {
  return byPrefix.find(([prefix]) => path.startsWith(prefix))?.[1] ?? 'train'
}
