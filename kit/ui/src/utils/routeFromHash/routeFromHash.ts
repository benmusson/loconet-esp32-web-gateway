/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The route named by a hash such as `#/monitor`, or the fallback when it names none of the routes.
 * @param hash `location.hash`.
 * @param routes The known route names.
 * @param fallback The route for an empty or unknown hash.
 */
export default function routeFromHash<T extends string>(
  hash: string,
  routes: readonly T[],
  fallback: T
): T {
  const name = hash.replace(/^#\/?/, '').split(/[/?]/)[0]
  return routes.find((route) => route === name) ?? fallback
}
