/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  BASE_THEMES,
  type BaseTheme,
  type ThemePreference,
} from '../resolveTheme'

/**
 * Read a stored theme preference, treating anything that is not a known theme as the fallback.
 * @param stored The stored value, or null when nothing is stored.
 * @param extraThemes Theme names the app adds to `light` and `dark`.
 * @param fallback The preference when nothing valid is stored; `system` follows the system.
 */
export default function parsePreference<Extra extends string = never>(
  stored: string | null,
  extraThemes: readonly Extra[] = [],
  fallback: ThemePreference<BaseTheme | Extra> = 'system'
): ThemePreference<BaseTheme | Extra> {
  const known: readonly string[] = [...BASE_THEMES, ...extraThemes]
  return stored !== null && known.includes(stored)
    ? (stored as BaseTheme | Extra)
    : fallback
}
