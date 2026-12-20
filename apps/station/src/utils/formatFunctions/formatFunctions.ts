import functionsOn from '../functionsOn'

/**
 * The functions that are on, such as `F0 F3`, or `none`.
 * @param functions Function states indexed by number; unknown (null) counts as off.
 */
export default function formatFunctions(
  functions: readonly (boolean | null)[]
): string {
  const on = functionsOn(functions)
  return on.length === 0 ? 'none' : on.map((number) => `F${number}`).join(' ')
}
