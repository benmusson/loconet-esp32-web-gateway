/* SPDX-License-Identifier: GPL-3.0-or-later */

/** The pages of the app at the top level. */
export type TopPage = 'home' | 'settings' | 'setup' | 'drive' | 'village'

/**
 * The top-level page a path belongs to, with home for the root and any path the app does not know.
 * @param pathname The path, such as `/settings/places/2`.
 */
export default function topPage(pathname: string): TopPage {
  const [first] = pathname.split('/').filter(Boolean)
  return first === 'settings' ||
    first === 'setup' ||
    first === 'drive' ||
    first === 'village'
    ? first
    : 'home'
}
