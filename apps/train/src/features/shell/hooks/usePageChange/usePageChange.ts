/* SPDX-License-Identifier: GPL-3.0-or-later */
import { isNativeBackSwipe, type PageChange } from '@loconet-web-gateway/ui'
import { useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { useNavigationType } from 'react-router'

import edgeTouches from '../../utils/edgeTouches'
import pageChange from '../../utils/pageChange'

/**
 * How the app got to `pathname` from the path shown before it, kept until the path changes again. A move back made
 * by Safari's own edge swipe is instant, since Safari has already animated it.
 * @param pathname The path shown now.
 */
export default function usePageChange(pathname: string): PageChange {
  const reduced = useReducedMotion() ?? false
  const navigation = useNavigationType()
  const [shown, setShown] = useState({
    pathname,
    change: pageChange(pathname, pathname, reduced),
  })
  if (shown.pathname !== pathname) {
    const swiped = navigation === 'POP' && isNativeBackSwipe(edgeTouches())
    const next = {
      pathname,
      change: pageChange(shown.pathname, pathname, reduced, swiped),
    }
    setShown(next)
    return next.change
  }
  return shown.change.reduced === reduced
    ? shown.change
    : { ...shown.change, reduced }
}
