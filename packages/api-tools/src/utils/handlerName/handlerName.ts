/**
 * The C handler name for an operation: `getSlot` becomes `api_get_slot`.
 * @param operationId The route's operationId.
 * @param prefix The handler prefix.
 * @returns The handler name.
 */
export default function handlerName(
  operationId: string,
  prefix: string
): string {
  return (
    prefix +
    operationId.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
  )
}
