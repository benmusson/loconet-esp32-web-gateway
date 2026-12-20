import type { Power, SwitchDirection } from '@loconet-gateway/api'
import type { PowerCommand } from '@loconet-gateway/common'

import type { TrainActions } from '../trainActions'

export type PaletteAction =
  | { kind: 'page'; page: string }
  | { kind: 'drive'; address: number }
  | { kind: 'release'; address: number }
  | { kind: 'function'; address: number; number: number }
  | { kind: 'switch'; address: number; direction: SwitchDirection }
  | { kind: 'power'; command: PowerCommand }
  | { kind: 'train'; command: TrainCommand }

export type TrainCommand = 'start' | 'finish' | 'stop' | 'reverse'

export interface PaletteCommand {
  id: string
  label: string
  hint: string
  action: PaletteAction
}

export interface PalettePage {
  id: string
  label: string
}

export interface PaletteContext {
  power?: Power['state']
  train?: TrainActions
  driven?: readonly number[]
  trainLoco?: number | null
  recent?: readonly number[]
}

function locoShortcuts(context: PaletteContext): PaletteCommand[] {
  const driven = context.driven ?? []
  const drive = [
    ...(context.trainLoco == null ? [] : [context.trainLoco]),
    ...(context.recent ?? []),
  ].filter(
    (address, index, all) =>
      !driven.includes(address) && all.indexOf(address) === index
  )
  return [
    ...driven.map((address) => ({
      id: `release-${address}`,
      label: `Release loco ${address}`,
      hint: 'driven',
      action: { kind: 'release' as const, address },
    })),
    ...drive.map((address) => ({
      id: `drive-${address}`,
      label: `Drive loco ${address}`,
      hint: address === context.trainLoco ? 'train' : 'recent',
      action: { kind: 'drive' as const, address },
    })),
  ]
}

function isUseful(command: PaletteCommand, context: PaletteContext): boolean {
  const { action } = command
  if (action.kind === 'power') return context.power !== action.command
  if (action.kind !== 'train' || !context.train) return true
  if (action.command === 'reverse') return true
  return context.train[action.command]
}

const fixed: PaletteCommand[] = [
  {
    id: 'power-on',
    label: 'Track power on',
    hint: 'on',
    action: { kind: 'power', command: 'on' },
  },
  {
    id: 'power-off',
    label: 'Track power off',
    hint: 'off',
    action: { kind: 'power', command: 'off' },
  },
  {
    id: 'stop-all',
    label: 'Stop all locos',
    hint: 'stop',
    action: { kind: 'power', command: 'emergency_stop' },
  },
  {
    id: 'train-start',
    label: 'Start the Christmas Train',
    hint: 'train start',
    action: { kind: 'train', command: 'start' },
  },
  {
    id: 'train-finish',
    label: 'Finish at the next station',
    hint: 'train finish',
    action: { kind: 'train', command: 'finish' },
  },
  {
    id: 'train-stop',
    label: 'Stop the Christmas Train',
    hint: 'train stop',
    action: { kind: 'train', command: 'stop' },
  },
  {
    id: 'train-reverse',
    label: 'Reverse the Christmas Train',
    hint: 'train reverse direction manual',
    action: { kind: 'train', command: 'reverse' },
  },
]

const switchWords: Record<string, SwitchDirection> = {
  t: 'thrown',
  throw: 'thrown',
  thrown: 'thrown',
  c: 'closed',
  close: 'closed',
  closed: 'closed',
}

function locoCommands(words: string[]): PaletteCommand[] {
  const [verb, second] = words
  const address = Number(words.at(-1))
  if (!Number.isInteger(address) || address < 0 || address > 9999) return []
  if (verb === 'release' && words.length === 2) {
    return [
      {
        id: `release-${address}`,
        label: `Release loco ${address}`,
        hint: `release ${address}`,
        action: { kind: 'release', address },
      },
    ]
  }
  const functionWord = /^f(\d{1,2})$/.exec(verb ?? '')
  const number = Number(functionWord?.[1])
  if (functionWord && number <= 28 && words.length === 2 && second) {
    return [
      {
        id: `function-${address}-${number}`,
        label: `Switch F${number} on loco ${address}`,
        hint: `f${number} ${address}`,
        action: { kind: 'function', address, number },
      },
    ]
  }
  return []
}

function addressCommands(words: string[]): PaletteCommand[] {
  const loco = locoCommands(words)
  if (loco.length > 0) return loco
  const number = Number(words.at(-1))
  if (!Number.isInteger(number) || number < 0) return []
  const verb = words.length > 1 ? words[0] : ''
  const direction = switchWords[verb]
  if (direction && number >= 1 && number <= 2048) {
    return [
      {
        id: `switch-${number}-${direction}`,
        label: `${direction === 'thrown' ? 'Throw' : 'Close'} switch ${number}`,
        hint: `${verb} ${number}`,
        action: { kind: 'switch', address: number, direction },
      },
    ]
  }
  if ((verb === '' || verb === 'drive' || verb === 'loco') && number <= 9999) {
    const drive: PaletteCommand = {
      id: `drive-${number}`,
      label: `Drive loco ${number}`,
      hint: `drive ${number}`,
      action: { kind: 'drive', address: number },
    }
    if (verb !== '' || number < 1 || number > 2048) return [drive]
    return [
      drive,
      ...(['thrown', 'closed'] as const).map((side) => ({
        id: `switch-${number}-${side}`,
        label: `${side === 'thrown' ? 'Throw' : 'Close'} switch ${number}`,
        hint: `${side === 'thrown' ? 'throw' : 'close'} ${number}`,
        action: { kind: 'switch' as const, address: number, direction: side },
      })),
    ]
  }
  return []
}

/**
 * The commands that match what was typed in the command palette: an address offers to drive that
 * loco or set that switch, `throw 12` or `close 12` set a switch, `f0 3` switches a function and
 * `release 3` lets a loco go, and other words match pages and actions such as track power and the
 * train. Commands that would change nothing, such as turning power on while it is on, are left
 * out. With nothing typed, the locos driven here come first, then the train's and recent ones.
 * @param query What was typed.
 * @param pages The pages to offer, in navigation order.
 * @param context The power and train state and the locos to put first.
 */
export default function paletteCommands(
  query: string,
  pages: readonly PalettePage[],
  context: PaletteContext = {}
): PaletteCommand[] {
  const useful = fixed.filter((command) => isUseful(command, context))
  const needle = query.trim().toLowerCase()
  const words = needle.split(/\s+/).filter(Boolean)
  const pageCommands: PaletteCommand[] = pages.map((page, index) => ({
    id: `page-${page.id}`,
    label: `Go to ${page.label}`,
    hint: `Alt ${index + 1}`,
    action: { kind: 'page', page: page.id },
  }))
  if (!needle) return [...locoShortcuts(context), ...pageCommands, ...useful]
  const matching = [
    ...pageCommands.filter((command) =>
      command.label.toLowerCase().includes(needle)
    ),
    ...useful.filter((command) =>
      `${command.label} ${command.hint}`.toLowerCase().includes(needle)
    ),
  ]
  return [...addressCommands(words), ...matching]
}
