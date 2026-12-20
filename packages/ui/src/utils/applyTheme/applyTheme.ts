import type { Theme } from '../resolveTheme'

/**
 * Mark the document with a theme; the theme tokens follow `data-theme`.
 * @param theme The theme to show.
 */
export default function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
}
