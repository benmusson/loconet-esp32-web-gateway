import type { SwitchDirection } from '@loconet-gateway/api'
import type { PowerCommand } from '@loconet-gateway/common'

export type PaletteAction =
  | { kind: 'page'; page: string }
  | { kind: 'drive'; address: number }
  | { kind: 'release'; address: number }
  | { kind: 'function'; address: number; number: number }
  | { kind: 'switch'; address: number; direction: SwitchDirection }
  | { kind: 'power'; command: PowerCommand }
  | { kind: 'train'; command: 'start' | 'finish' | 'stop' }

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

function recentCommands(recent: readonly number[]): PaletteCommand[] {
  return recent.map((address) => ({
    id: `drive-${address}`,
    label: `Drive loco ${address}`,
    hint: 'recent',
    action: { kind: 'drive', address },
  }))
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
    label: 'Start the Christmas train',
    hint: 'train start',
    action: { kind: 'train', command: 'start' },
  },
  {
    id: 'train-finish',
    label: 'Park the train at the next station',
    hint: 'train park',
    action: { kind: 'train', command: 'finish' },
  },
  {
    id: 'train-stop',
    label: 'Stop the Christmas train',
    hint: 'train stop',
    action: { kind: 'train', command: 'stop' },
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
 * train. With nothing typed, recent locos come first.
 * @param query What was typed.
 * @param pages The pages to offer, in navigation order.
 * @param recent Recent loco addresses, most recent first.
 */
export default function paletteCommands(
  query: string,
  pages: readonly PalettePage[],
  recent: readonly number[] = []
): PaletteCommand[] {
  const needle = query.trim().toLowerCase()
  const words = needle.split(/\s+/).filter(Boolean)
  const pageCommands: PaletteCommand[] = pages.map((page, index) => ({
    id: `page-${page.id}`,
    label: `Go to ${page.label}`,
    hint: `alt ${index + 1}`,
    action: { kind: 'page', page: page.id },
  }))
  if (!needle) return [...recentCommands(recent), ...pageCommands, ...fixed]
  const matching = [
    ...pageCommands.filter((command) =>
      command.label.toLowerCase().includes(needle)
    ),
    ...fixed.filter((command) =>
      `${command.label} ${command.hint}`.toLowerCase().includes(needle)
    ),
  ]
  return [...addressCommands(words), ...matching]
}
