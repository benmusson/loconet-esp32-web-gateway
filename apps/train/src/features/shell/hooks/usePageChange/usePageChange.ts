/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { PageChange } from '@loconet-web-gateway/ui'
import { useReducedMotion } from 'motion/react'
import { useState } from 'react'

import pageChange from '../../utils/pageChange'

/**
 * How the app got to `pathname` from the path shown before it, kept until the path changes again.
 * @param pathname The path shown now.
 */
export default function usePageChange(pathname: string): PageChange {
  const reduced = useReducedMotion() ?? false
  const [shown, setShown] = useState({
    pathname,
    change: pageChange(pathname, pathname, reduced),
  })
  if (shown.pathname !== pathname) {
    const next = {
      pathname,
      change: pageChange(shown.pathname, pathname, reduced),
    }
    setShown(next)
    return next.change
  }
  return shown.change.reduced === reduced
    ? shown.change
    : { ...shown.change, reduced }
}
