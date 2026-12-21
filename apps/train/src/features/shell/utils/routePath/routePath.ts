/* SPDX-License-Identifier: GPL-3.0-or-later */
/** The pages of the app. */
export const ROUTES = ['home', 'settings', 'season', 'setup'] as const

export type Route = (typeof ROUTES)[number]

/**
 * A path from the hash as a page of the app and the parts after it, with home for an empty or
 * unknown path.
 * @param path The parts of the hash's path.
 */
export default function routePath(path: readonly string[]): string[] {
  const [route, ...rest] = path
  if (!ROUTES.some((known) => known === route) || route === 'home') {
    return ['home']
  }
  return [route, ...rest]
}

/**
 * Whether two paths name the same view.
 * @param a One path.
 * @param b The other.
 */
export function samePath(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((part, index) => part === b[index])
}
