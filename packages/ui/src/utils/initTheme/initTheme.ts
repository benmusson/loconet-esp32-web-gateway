/* SPDX-License-Identifier: GPL-3.0-or-later */
import applyTheme from '../applyTheme'
import { DARK_SCHEME_QUERY } from '../mediaQueries'
import parsePreference from '../parsePreference'
import resolveTheme from '../resolveTheme'

/**
 * Apply the stored or system theme to the document. Call before the first render to avoid a flash.
 * @param storageKey The localStorage key holding the user's choice.
 * @param extraThemes Theme names the app adds to `light` and `dark`.
 * @param fallback The theme before the user picks one; `system` follows the system.
 */
export default function initTheme(
  storageKey: string,
  extraThemes: readonly string[] = [],
  fallback = 'system'
): void {
  const preference = parsePreference(
    localStorage.getItem(storageKey),
    extraThemes,
    fallback
  )
  applyTheme(
    resolveTheme(preference, window.matchMedia(DARK_SCHEME_QUERY).matches)
  )
}
