export type SettingsSection = 'track' | 'train' | 'buttons' | 'show' | 'guests'

const byPrefix: [string, SettingsSection][] = [
  ['zones', 'track'],
  ['functions', 'buttons'],
  ['schedule', 'show'],
]

/**
 * The settings section that holds a field, for jumping to the first problem.
 * @param path A field path from `validateConfig`, such as `zones.2.sensor`.
 */
export default function sectionForError(path: string): SettingsSection {
  return byPrefix.find(([prefix]) => path.startsWith(prefix))?.[1] ?? 'train'
}
