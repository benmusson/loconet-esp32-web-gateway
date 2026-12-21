/* SPDX-License-Identifier: GPL-3.0-or-later */
import functionsOn from '../../utils/functionsOn'
import './functionPills.css'

/**
 * The functions that are on as small lit labels, or a dash when none are.
 */
export default function FunctionPills({
  functions,
}: {
  functions: readonly (boolean | null)[]
}) {
  const on = functionsOn(functions)
  if (on.length === 0) return <span className="muted">–</span>
  return (
    <span className="function-pills">
      {on.map((number) => (
        <span key={number} className="function-pill">
          F{number}
        </span>
      ))}
    </span>
  )
}
