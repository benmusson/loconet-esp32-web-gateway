/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useState } from 'react'

import routeFromHash from '../../utils/routeFromHash'

/**
 * The route named by the page's hash, kept current as the hash changes.
 * @param routes The known route names.
 * @param fallback The route for an empty or unknown hash.
 */
export default function useHashRoute<T extends string>(
  routes: readonly T[],
  fallback: T
): T {
  const read = () => routeFromHash(location.hash, routes, fallback)
  const [route, setRoute] = useState(read)

  useEffect(() => {
    const follow = () =>
      setRoute(routeFromHash(location.hash, routes, fallback))
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [routes, fallback])

  return route
}
