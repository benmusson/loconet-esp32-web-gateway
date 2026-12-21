/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useState } from 'react'

/**
 * True once `flag` has stayed true for `delayMs`. Use it for loading indicators, so fast answers
 * show no indicator at all instead of a flash.
 * @param flag The condition, such as "still loading".
 * @param delayMs How long the condition must hold.
 */
export default function useDelayedFlag(flag: boolean, delayMs = 400): boolean {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!flag) {
      setShown(false)
      return
    }
    const timer = setTimeout(() => setShown(true), delayMs)
    return () => clearTimeout(timer)
  }, [flag, delayMs])
  return flag && shown
}
