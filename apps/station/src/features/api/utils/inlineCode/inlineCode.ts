/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface TextPart {
  text: string
  code: boolean
  start: number
}

/**
 * Split text at backticks into plain parts and `code` parts.
 * @param text Text that may mark code with backticks, such as "state `released`".
 * @returns The parts in order; `start` is where each begins in the text, unique per part.
 */
export default function inlineCode(text: string): TextPart[] {
  const parts: TextPart[] = []
  let start = 0
  text.split('`').forEach((part, index) => {
    if (part !== '') parts.push({ text: part, code: index % 2 === 1, start })
    start += part.length + 1
  })
  return parts
}
