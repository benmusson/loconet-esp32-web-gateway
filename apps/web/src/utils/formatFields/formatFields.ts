import type { Packet } from '@loconet-gateway/api'

/**
 * Decoded packet fields as `name=value` pairs separated by spaces.
 * @param fields The packet's decoded fields.
 */
export default function formatFields(fields: Packet['fields']): string {
  return Object.entries(fields)
    .map(([name, value]) => `${name}=${formatValue(value)}`)
    .join(' ')
}

function formatValue(value: unknown): string {
  if (value !== null && typeof value === 'object') return JSON.stringify(value)
  return String(value)
}
