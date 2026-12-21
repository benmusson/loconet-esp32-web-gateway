/* SPDX-License-Identifier: GPL-3.0-or-later */
export type MessageFamily =
  'power' | 'loco' | 'slot' | 'switch' | 'sensor' | 'reply' | 'other'

export const MESSAGE_FAMILIES: MessageFamily[] = [
  'power',
  'loco',
  'slot',
  'switch',
  'sensor',
  'reply',
  'other',
]

export const familyLabels: Record<MessageFamily, string> = {
  power: 'Power',
  loco: 'Loco',
  slot: 'Slot',
  switch: 'Switch',
  sensor: 'Sensor',
  reply: 'Reply',
  other: 'Other',
}

const families: Record<number, MessageFamily> = {
  130: 'power',
  131: 'power',
  133: 'power',
  160: 'loco',
  161: 'loco',
  162: 'loco',
  163: 'loco',
  182: 'loco',
  191: 'loco',
  181: 'slot',
  184: 'slot',
  185: 'slot',
  186: 'slot',
  187: 'slot',
  231: 'slot',
  239: 'slot',
  176: 'switch',
  177: 'switch',
  188: 'switch',
  189: 'switch',
  178: 'sensor',
  180: 'reply',
}

/**
 * Which kind of LocoNet message an opcode is, for colouring and filtering the monitor.
 * @param opcode The opcode byte.
 */
export default function messageFamily(opcode: number): MessageFamily {
  return families[opcode] ?? 'other'
}
