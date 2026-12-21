/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ComponentType, lazy } from 'react'

/** A lazily loaded view, with a way to load it ahead of time. */
export interface Preloadable<Props extends object> {
  Lazy: ComponentType<Props>
  loaded: ComponentType<Props> | null
  preload: () => Promise<unknown>
}

/**
 * Like `React.lazy`, with a `preload` to fetch the code ahead of time. Show it with `Preloaded`,
 * which renders it straight away once loaded instead of suspending for a frame.
 * @param load Imports the module whose default export is the view.
 */
export default function preloadable<Props extends object>(
  load: () => Promise<{ default: ComponentType<Props> }>
): Preloadable<Props> {
  const view: Preloadable<Props> = {
    Lazy: lazy(() => view.preload() as ReturnType<typeof load>),
    loaded: null,
    preload: () =>
      load().then((module) => {
        view.loaded = module.default
        return module
      }),
  }
  return view
}
