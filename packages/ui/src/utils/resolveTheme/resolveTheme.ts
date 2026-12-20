export type Theme = 'light' | 'dark'
export type ThemePreference = Theme | 'system'

/**
 * The theme to show for a preference.
 * @param preference The user's choice, or `system` to follow the operating system.
 * @param systemPrefersDark Whether the operating system asks for a dark theme.
 * @returns `light` or `dark`.
 */
export default function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean
): Theme {
  if (preference !== 'system') return preference
  return systemPrefersDark ? 'dark' : 'light'
}
