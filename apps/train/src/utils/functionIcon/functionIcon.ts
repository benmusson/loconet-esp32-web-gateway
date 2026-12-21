/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { IconName } from '@loconet-web-gateway/ui'

const byWord: [RegExp, IconName][] = [
  [/light|lamp|head/i, 'lightbulb'],
  [/bell|chime/i, 'bell'],
  [/whistle|horn|toot/i, 'megaphone'],
  [/smoke|steam/i, 'cloud'],
  [/sound|music|carol|song/i, 'sparkles'],
]

/**
 * The icon for a function button, chosen from words in its label, such as a bell for `Bell`.
 * @param label The button's label.
 */
export default function functionIcon(label: string): IconName {
  return byWord.find(([words]) => words.test(label))?.[1] ?? 'sparkles'
}
