import {
  BASE_THEMES,
  type BaseTheme,
  type ThemePreference,
} from '../resolveTheme'

/**
 * Read a stored theme preference, treating anything that is not a known theme as `system`.
 * @param stored The stored value, or null when nothing is stored.
 * @param extraThemes Theme names the app adds to `light` and `dark`.
 */
export default function parsePreference<Extra extends string = never>(
  stored: string | null,
  extraThemes: readonly Extra[] = []
): ThemePreference<BaseTheme | Extra> {
  const known: readonly string[] = [...BASE_THEMES, ...extraThemes]
  return stored !== null && known.includes(stored)
    ? (stored as BaseTheme | Extra)
    : 'system'
}
