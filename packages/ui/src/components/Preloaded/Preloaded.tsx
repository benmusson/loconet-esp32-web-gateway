/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Preloadable } from '../../utils/preloadable'

export interface PreloadedProps<Props extends object> {
  view: Preloadable<Props>
  props: Props
}

/**
 * Show a view made with `preloadable`: at once when its code has loaded, otherwise through
 * `React.lazy`, suspending until it has.
 */
export default function Preloaded<Props extends object>({
  view,
  props,
}: PreloadedProps<Props>) {
  const View = view.loaded ?? view.Lazy
  return <View {...props} />
}
