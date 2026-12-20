import { useCallback, useEffect, useState } from 'react'

import applyTheme from '../../utils/applyTheme'
import darkSchemeQuery from '../../utils/darkSchemeQuery'
import parsePreference from '../../utils/parsePreference'
import resolveTheme, {
  type Theme,
  type ThemePreference,
} from '../../utils/resolveTheme'

export interface ThemeControl {
  theme: Theme
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
  toggle: () => void
}

/**
 * The current theme. It follows the operating system until the user picks one, which is remembered.
 * @param storageKey The localStorage key holding the user's choice.
 */
export default function useTheme(storageKey: string): ThemeControl {
  const [preference, setStoredPreference] = useState(() =>
    parsePreference(localStorage.getItem(storageKey))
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
    (next: ThemePreference) => {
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
