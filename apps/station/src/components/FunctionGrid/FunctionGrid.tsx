import { Button } from '@esp32-web/ui'
import { useState } from 'react'

import shownFunctions from '../../utils/shownFunctions'
import './functionGrid.css'

export interface FunctionGridProps {
  functions: readonly boolean[]
  label: string
  onToggle: (number: number, on: boolean) => void
}

/**
 * Toggles for F0 to F12, with F13 to F28 on request. Functions that are on are lit.
 */
export default function FunctionGrid({
  functions,
  label,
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
        {shownFunctions(showAll).map((number) => {
          const on = functions[number] ?? false
          return (
            <button
              key={number}
              type="button"
              className="function-key"
              aria-pressed={on}
              onClick={() => onToggle(number, !on)}
            >
              F{number}
            </button>
          )
        })}
      </fieldset>
    </div>
  )
}
