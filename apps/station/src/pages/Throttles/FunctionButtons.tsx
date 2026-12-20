import { Button, Toggle } from '@esp32-web/ui'
import type { DriveRequest } from '@loconet-gateway/api'
import { useState } from 'react'

import functionChange from '../../utils/functionChange'
import shownFunctions from '../../utils/shownFunctions'

export interface FunctionButtonsProps {
  functions: boolean[]
  onChange: (functions: DriveRequest['functions']) => void
}

/**
 * Toggles for F0 to F12, with F13 to F28 on request.
 */
export default function FunctionButtons({
  functions,
  onChange,
}: FunctionButtonsProps) {
  const [showAll, setShowAll] = useState(false)

  return (
    <div className="functions">
      <div className="functions-header">
        <span>Functions</span>
        <Button size="xs" variant="ghost" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Hide F13 to F28' : 'Show F13 to F28'}
        </Button>
      </div>
      <fieldset className="function-grid" aria-label="Functions">
        {shownFunctions(showAll).map((number) => (
          <Toggle
            key={number}
            pressed={functions[number] ?? false}
            onPressedChange={(on) =>
              onChange(functionChange(number, on).functions)
            }
          >
            F{number}
          </Toggle>
        ))}
      </fieldset>
    </div>
  )
}
