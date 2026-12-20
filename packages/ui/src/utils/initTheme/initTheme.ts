import applyTheme from '../applyTheme'
import darkSchemeQuery from '../darkSchemeQuery'
import parsePreference from '../parsePreference'
import resolveTheme from '../resolveTheme'

/**
 * Apply the stored or system theme to the document. Call before the first render to avoid a flash.
 * @param storageKey The localStorage key holding the user's choice.
 * @param extraThemes Theme names the app adds to `light` and `dark`.
 */
export default function initTheme(
  storageKey: string,
  extraThemes: readonly string[] = []
): void {
  const preference = parsePreference(
    localStorage.getItem(storageKey),
    extraThemes
  )
  applyTheme(resolveTheme(preference, darkSchemeQuery().matches))
}
