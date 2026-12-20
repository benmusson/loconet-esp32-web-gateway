/**
 * Mark the document with a theme; the theme tokens follow `data-theme`.
 * @param theme The theme name to show.
 */
export default function applyTheme(theme: string): void {
  document.documentElement.dataset.theme = theme
}
