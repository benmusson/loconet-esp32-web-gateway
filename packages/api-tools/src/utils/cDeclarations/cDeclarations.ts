/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CEnum, CField, CList, CNamed, CStruct, CUnion } from '../../types'
import { memberName } from '../cNames'
import {
  constantName,
  constantPrefix,
  functionPrefix,
  hasDefaults,
  hasFlag,
  hasMember,
  memberType,
  typeName,
} from '../cSymbols'
import { docComment } from '../cText'

function described(text: string | undefined, indent = ''): string[] {
  return text ? docComment(text, indent) : []
}

function enumDeclaration(type: CEnum): string[] {
  const name = typeName(type.id)
  const prefix = constantPrefix(type.id)
  return [
    ...described(type.description),
    `typedef enum ${name} {`,
    ...type.values.map(
      (value, index) =>
        `    ${constantName(type.id, value)}${index === 0 ? ' = 0' : ''},`
    ),
    `} ${name};`,
    '',
    `#define ${prefix}_COUNT ${type.values.length}`,
    '',
    `extern const char *const ${functionPrefix(type.id)}_names[${prefix}_COUNT];`,
  ]
}

function arraySize(field: CField): string {
  return field.array ? `[${field.array.maxItems}]` : ''
}

function fieldMembers(field: CField): string[] {
  const type = memberType(field.value)
  const size =
    field.value.kind === 'text' ? `[${field.value.maxLength + 1}]` : ''
  const flag = hasFlag(field)
    ? [`    bool ${hasMember(field)}${arraySize(field)};`]
    : []
  const value = type
    ? [
        ...described(field.description, '    '),
        `    ${type}${type.endsWith('*') ? '' : ' '}${field.member}${arraySize(field)}${size};`,
      ]
    : []
  const count = field.array?.counted
    ? [`    size_t ${field.member}_count;`]
    : []
  return [...flag, ...value, ...count]
}

function structDeclaration(type: CStruct): string[] {
  const name = typeName(type.id)
  const members = type.fields.flatMap(fieldMembers)
  return [
    ...described(type.description),
    `typedef struct ${name} {`,
    ...(members.length > 0 ? members : ['    bool empty;']),
    `} ${name};`,
  ]
}

function listDeclaration(type: CList): string[] {
  const name = typeName(type.id)
  return [
    ...docComment(
      `${typeName(type.item.id)} items, encoded one at a time: @c next fills in each and returns false after the last.`
    ),
    `typedef struct ${name} {`,
    '    void *context;',
    `    bool (*next)(void *context, ${typeName(type.item.id)} *out);`,
    `} ${name};`,
  ]
}

function unionDeclaration(type: CUnion): string[] {
  const name = typeName(type.id)
  const tag = `${name}Type`
  const constants = type.members.map(
    (member, index) =>
      `    ${constantName(type.id, member.value)}${index === 0 ? ' = 0' : ''},`
  )
  return [
    `typedef enum ${tag} {`,
    ...constants,
    `} ${tag};`,
    '',
    ...described(type.description),
    `typedef struct ${name} {`,
    `    ${tag} ${type.tag};`,
    '    union {',
    ...type.members.map(
      (member) =>
        `        ${typeName(member.struct.id)} ${memberName(member.value)};`
    ),
    '    } as;',
    `} ${name};`,
  ]
}

function functionDeclarations(type: CStruct | CList | CUnion): string[] {
  const name = typeName(type.id)
  const prefix = functionPrefix(type.id)
  if (type.kind !== 'struct') {
    return [
      `/** @brief Write a ${name} as JSON. */`,
      `bool ${prefix}_write(const void *value, ApiCodecWriter *writer);`,
      '',
    ]
  }
  return [
    ...(hasDefaults(type)
      ? [
          `/** @brief The defaults the schema gives; zero for fields with none. */`,
          `extern const ${name} ${prefix}_default;`,
          '',
        ]
      : []),
    `/** @brief How ${name} is encoded and decoded, field by field. */`,
    `extern const ApiCodecType ${prefix}_codec;`,
    '',
  ]
}

/**
 * The header declarations of one type: the type, and the functions that encode and decode it.
 * @param type The type.
 * @returns The lines, ending with a blank line.
 */
export default function cDeclarations(type: CNamed): string[] {
  switch (type.kind) {
    case 'enum':
      return [...enumDeclaration(type), '']
    case 'struct':
      return [...structDeclaration(type), '', ...functionDeclarations(type)]
    case 'list':
      return [...listDeclaration(type), '', ...functionDeclarations(type)]
    case 'union':
      return [...unionDeclaration(type), '', ...functionDeclarations(type)]
  }
}
