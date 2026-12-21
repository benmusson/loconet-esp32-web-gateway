/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import shownFunctions from '../../utils/shownFunctions'
import './functionGrid.css'

export interface FunctionGridProps {
  functions: readonly boolean[]
  label: string
  names?: ReadonlyMap<number, string>
  hidden?: ReadonlySet<number>
  onToggle: (number: number, on: boolean) => void
}

/**
 * Toggles for F0 to F12, with F13 to F28 on request, named where the loco's functions are known
 * and leaving out any shown elsewhere. Functions that are on are lit.
 */
export default function FunctionGrid({
  functions,
  label,
  names,
  hidden,
  onToggle,
}: FunctionGridProps) {
  const [showAll, setShowAll] = useState(false)
  const onCount = functions.filter(Boolean).length

  return (
    <div className="functions">
      <div className="functions-header">
        <span>
          Functions
          {onCount > 0 && <span className="functions-count">{onCount} on</span>}
        </span>
        <Button size="xs" variant="ghost" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Hide F13 to F28' : 'Show F13 to F28'}
        </Button>
      </div>
      <fieldset className="function-grid" aria-label={label}>
        {shownFunctions(showAll)
          .filter((number) => !hidden?.has(number))
          .map((number) => {
            const on = functions[number] ?? false
            return (
              <button
                key={number}
                type="button"
                className="function-key"
                aria-pressed={on}
                data-named={names?.has(number) || undefined}
                data-wide={number === 0 || names?.has(number) || undefined}
                onClick={() => onToggle(number, !on)}
              >
                F{number}
                {names?.has(number) && (
                  <span className="function-name">{names.get(number)}</span>
                )}
              </button>
            )
          })}
      </fieldset>
    </div>
  )
}
