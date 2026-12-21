/**
 * The comment lines a generated C or TypeScript file starts with: the SPDX license line, then one line for each line
 * of a notice.
 * @param license The SPDX license identifier.
 * @param notice Lines to add after the license, such as where the file came from.
 * @returns The comment's lines.
 */
export default function fileHeader(
  license: string,
  notice: string[] = []
): string[] {
  return [
    `/* SPDX-License-Identifier: ${license} */`,
    ...notice.map((line) => `/* ${line.replace(/\*\//g, '* /')} */`),
  ]
}
