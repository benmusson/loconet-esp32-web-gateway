/* SPDX-License-Identifier: GPL-3.0-or-later */
const keywords = new Set([
  'auto',
  'bool',
  'break',
  'case',
  'char',
  'const',
  'continue',
  'default',
  'do',
  'double',
  'else',
  'enum',
  'extern',
  'float',
  'for',
  'goto',
  'if',
  'inline',
  'int',
  'long',
  'register',
  'restrict',
  'return',
  'short',
  'signed',
  'sizeof',
  'static',
  'struct',
  'switch',
  'typedef',
  'union',
  'unsigned',
  'void',
  'volatile',
  'while',
])

/**
 * A name in snake_case: `TrainZoneStats` and `trainZoneStats` become `train_zone_stats`.
 * @param name A PascalCase, camelCase or snake_case name.
 * @returns The snake_case name.
 */
export function snakeCase(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .toLowerCase()
}

/**
 * A name in PascalCase: `access_point` becomes `AccessPoint`.
 * @param name A snake_case or camelCase name.
 * @returns The PascalCase name.
 */
export function pascalCase(name: string): string {
  return name
    .split(/[^A-Za-z0-9]+/)
    .filter((part) => part.length > 0)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('')
}

/**
 * A constant name: `28_trinary` becomes `28_TRINARY`.
 * @param name Any name or literal value.
 * @returns The upper-case snake_case name.
 */
export function upperCase(name: string): string {
  return snakeCase(name).toUpperCase()
}

/**
 * A struct member for a JSON property, with a trailing underscore when the name is a C keyword.
 * @param name The property name, such as `switch`.
 * @returns The member name, such as `switch_`.
 */
export function memberName(name: string): string {
  const snake = snakeCase(name)
  return keywords.has(snake) ? `${snake}_` : snake
}
