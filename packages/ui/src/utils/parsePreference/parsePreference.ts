import type { ThemePreference } from '../resolveTheme'

/**
 * Read a stored theme preference, treating anything unknown as `system`.
 * @param stored The stored value, or null when nothing is stored.
 */
export default function parsePreference(
  stored: string | null
): ThemePreference {
  return stored === 'light' || stored === 'dark' ? stored : 'system'
}
