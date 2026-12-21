/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useCallback, useEffect, useState } from 'react'

import applyTheme from '../../utils/applyTheme'
import darkSchemeQuery from '../../utils/darkSchemeQuery'
import parsePreference from '../../utils/parsePreference'
import resolveTheme, {
  type BaseTheme,
  type ThemePreference,
} from '../../utils/resolveTheme'

export interface ThemeControl<Name extends string = BaseTheme> {
  theme: Name
  preference: ThemePreference<Name>
  setPreference: (preference: ThemePreference<Name>) => void
  toggle: () => void
}

/**
 * The current theme. It follows the operating system until the user picks one, which is remembered.
 * An app can add its own themes by name; each needs a `:root[data-theme="name"]` block of tokens.
 * @param storageKey The localStorage key holding the user's choice.
 * @param extraThemes Theme names the app adds to `light` and `dark`. Pass a constant array.
 * @param fallback The theme before the user picks one; `system` follows the system.
 */
export default function useTheme<Extra extends string = never>(
  storageKey: string,
  extraThemes: readonly Extra[] = [],
  fallback: ThemePreference<BaseTheme | Extra> = 'system'
): ThemeControl<BaseTheme | Extra> {
  const [preference, setStoredPreference] = useState(() =>
    parsePreference(localStorage.getItem(storageKey), extraThemes, fallback)
  )
  const [prefersDark, setPrefersDark] = useState(
    () => darkSchemeQuery().matches
  )
  const theme = resolveTheme(preference, prefersDark)

  useEffect(() => applyTheme(theme), [theme])

  useEffect(() => {
    const media = darkSchemeQuery()
    const follow = () => setPrefersDark(media.matches)
    media.addEventListener('change', follow)
    return () => media.removeEventListener('change', follow)
  }, [])

  const setPreference = useCallback(
    (next: ThemePreference<BaseTheme | Extra>) => {
      if (next === 'system') localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, next)
      setStoredPreference(next)
    },
    [storageKey]
  )

  const toggle = useCallback(
    () => setPreference(theme === 'dark' ? 'light' : 'dark'),
    [setPreference, theme]
  )

  return { theme, preference, setPreference, toggle }
}
