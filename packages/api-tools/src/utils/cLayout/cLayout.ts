/* SPDX-License-Identifier: GPL-3.0-or-later */
const columns = 120

/**
 * A call or declaration, on one line when it fits, else with one argument per line as clang-format lays it out.
 * @param indent The spaces before it.
 * @param head Everything up to the opening parenthesis, such as `bool api_x_from_json`.
 * @param items The arguments or parameters.
 * @param tail What follows the closing parenthesis, such as `;` or ` {`.
 * @returns The lines.
 */
export function cList(
  indent: string,
  head: string,
  items: string[],
  tail: string
): string[] {
  const single = `${indent}${head}(${items.join(', ')})${tail}`
  if (single.length <= columns) return [single]
  return [
    `${indent}${head}(`,
    ...items.map(
      (item, index) =>
        `${indent}    ${item}${index < items.length - 1 ? ',' : ''}`
    ),
    `${indent})${tail}`,
  ]
}

/**
 * An if statement with one statement in its body: on one line when it fits, else with braces.
 * @param indent The spaces before it.
 * @param condition The condition, without parentheses.
 * @param statement The body, such as `return false;`.
 * @returns The lines.
 */
export function cIf(
  indent: string,
  condition: string,
  statement: string
): string[] {
  const single = `${indent}if (${condition}) ${statement}`
  if (single.length <= columns) return [single]
  return [
    `${indent}if (${condition}) {`,
    `${indent}    ${statement}`,
    `${indent}}`,
  ]
}
