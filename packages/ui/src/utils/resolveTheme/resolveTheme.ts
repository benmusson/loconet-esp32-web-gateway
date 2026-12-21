/* SPDX-License-Identifier: GPL-3.0-or-later */
export const BASE_THEMES = ['light', 'dark'] as const
export type BaseTheme = (typeof BASE_THEMES)[number]
export type Theme = BaseTheme
export type ThemePreference<Name extends string = BaseTheme> = Name | 'system'

/**
 * The theme to show for a preference.
 * @param preference The user's choice: a theme name, or `system` to follow the operating system.
 * @param systemPrefersDark Whether the operating system asks for a dark theme.
 * @returns The chosen theme, or `light` or `dark` for `system`.
 */
export default function resolveTheme<Name extends string>(
  preference: ThemePreference<Name>,
  systemPrefersDark: boolean
): Name | BaseTheme {
  if (preference !== 'system') return preference
  return systemPrefersDark ? 'dark' : 'light'
}
