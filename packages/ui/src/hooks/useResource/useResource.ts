/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useSyncExternalStore } from 'react'

import type { Resource, ResourceState } from '../../utils/createResource'

/**
 * A resource's data, error and loading state. Loads it when first shown unless `lazy`.
 * @param resource A resource from `createResource`.
 * @param lazy Leave loading to an explicit `load` or `reload`.
 */
export default function useResource<T>(
  resource: Resource<T>,
  lazy = false
): ResourceState<T> {
  const state = useSyncExternalStore(
    resource.subscribe,
    resource.getState,
    resource.getState
  )
  useEffect(() => {
    if (!lazy) resource.load()
  }, [resource, lazy])
  return state
}
