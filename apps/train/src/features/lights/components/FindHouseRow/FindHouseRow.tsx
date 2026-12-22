/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { Row } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

import { findHouse } from '../../../../store'

export interface FindHouseRowProps {
  house: number
  ready: boolean
}

const BLINK_MS = 3_000

/**
 * A row that blinks the house white for 3 seconds, to see which LEDs it has, while the board is connected and the
 * house is saved.
 */
export default function FindHouseRow({ house, ready }: FindHouseRowProps) {
  const [blinking, setBlinking] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const find = useMutation({
    mutationFn: () => findHouse(house),
    onSuccess: () => {
      setBlinking(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setBlinking(false), BLINK_MS)
    },
  })
  return (
    <>
      <Row
        label={blinking ? 'Blinking…' : 'Find this house'}
        tone="accent"
        disabled={!ready || find.isPending || blinking}
        onClick={() => find.mutate()}
      />
      <ErrorText error={find.error} />
    </>
  )
}
