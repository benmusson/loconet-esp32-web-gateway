/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon } from '@loconet-web-gateway/ui'
import './checkMark.css'

export interface CheckMarkProps {
  done: boolean
  number?: number
}

/**
 * A round mark for a checklist row: an empty ring, or a number in it, until done, then a gold
 * tick that pops in.
 */
export default function CheckMark({ done, number }: CheckMarkProps) {
  return (
    <span className="check-mark" data-done={done || undefined} aria-hidden>
      {done ? <Icon name="check" size={16} /> : number}
    </span>
  )
}
