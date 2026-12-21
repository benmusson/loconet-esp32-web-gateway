/** A generated C header and its source file. */
export interface CFile {
  header: string
  source: string
}

/**
 * A C string literal for a text.
 * @param text Any text.
 * @returns The quoted, escaped literal.
 */
export function cString(text: string): string {
  const escaped = text
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
  return `"${escaped}"`
}

function wrapWords(text: string, width: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/).filter((part) => part.length > 0)) {
    if (line && line.length + 1 + word.length > width) {
      lines.push(line)
      line = word
    } else {
      line = line ? `${line} ${word}` : word
    }
  }
  if (line) lines.push(line)
  return lines
}

/**
 * A Doxygen comment, on one line when it fits the 120 columns clang-format allows, else wrapped as clang-format
 * would wrap it.
 * @param text The description.
 * @param indent The spaces before the comment.
 * @returns The comment's lines.
 */
export function docComment(text: string, indent = ''): string[] {
  const safe = text.replace(/\*\//g, '* /')
  const single = `${indent}/** @brief ${safe} */`
  if (single.length <= 120) return [single]
  const prefix = `${indent} * `
  const lines = wrapWords(`@brief ${safe}`, 120 - prefix.length)
  return [`${indent}/**`, ...lines.map((line) => prefix + line), `${indent} */`]
}

/**
 * The comment lines a generated C file starts with: the SPDX license line, then one line for each line of a notice.
 * @param license The SPDX license identifier.
 * @param notice Lines to add after the license, such as where the file came from.
 * @returns The comment's lines.
 */
export function fileHeader(license: string, notice: string[] = []): string[] {
  return [
    `/* SPDX-License-Identifier: ${license} */`,
    ...notice.map((line) => `/* ${line.replace(/\*\//g, '* /')} */`),
  ]
}
