import { coalesce, errorMessage } from '@esp32-web/ui'
import { useCallback, useMemo, useRef, useState } from 'react'

import { driveTrain } from '../../store'

export interface ManualSpeed {
  speed: number | null
  error: string | null
  setSpeed: (speed: number) => void
  startDrag: () => void
  endDrag: () => void
}

/**
 * Drive the train's speed by hand. Changes are coalesced so dragging sends at most one request
 * at a time, and the requested speed shows until the gateway has taken it.
 * @param limit The highest speed allowed.
 */
export default function useManualSpeed(limit: number): ManualSpeed {
  const [draft, setDraft] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const dragging = useRef(false)
  const sender = useMemo(
    () => coalesce((speed: number) => driveTrain({ speed })),
    []
  )

  const settle = useCallback(() => {
    if (!dragging.current && !sender.busy) setDraft(null)
  }, [sender])

  const setSpeed = useCallback(
    (speed: number) => {
      const next = Math.min(limit, Math.max(0, Math.round(speed)))
      setError(null)
      setDraft(next)
      sender
        .push(next)
        .catch((thrown) => setError(errorMessage(thrown)))
        .finally(settle)
    },
    [limit, sender, settle]
  )

  return {
    speed: draft,
    error,
    setSpeed,
    startDrag: () => {
      dragging.current = true
    },
    endDrag: () => {
      dragging.current = false
      settle()
    },
  }
}
