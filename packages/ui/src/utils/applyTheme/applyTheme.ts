/* SPDX-License-Identifier: GPL-3.0-or-later */
export const THEME_SWITCHING_CLASS = 'theme-switching'

/**
 * Mark the document with a theme; the theme tokens follow `data-theme`. When the theme changes,
 * transitions are held off for a frame so every colour switches at once.
 * @param theme The theme name to show.
 */
export default function applyTheme(theme: string): void {
  const root = document.documentElement
  if (root.dataset.theme === theme) return
  const switching = root.dataset.theme !== undefined
  if (switching) root.classList.add(THEME_SWITCHING_CLASS)
  root.dataset.theme = theme
  if (!switching) return
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.classList.remove(THEME_SWITCHING_CLASS))
  )
}
