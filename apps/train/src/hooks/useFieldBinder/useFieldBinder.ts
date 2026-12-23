/* SPDX-License-Identifier: GPL-3.0-or-later */

import fieldLabel from '../../utils/fieldLabels'
import type { FormErrors } from '../../utils/formErrors'
import rangeAt, { type Range } from '../../utils/rangeAt'
import ruleAt from '../../utils/ruleAt'

type KeysOf<T, Kind> = {
  [K in keyof T]: T[K] extends Kind ? K : never
}[keyof T] &
  string

/** What a stepper row for a number setting needs. */
export interface NumberField {
  label: string
  value: number
  range: Range
  error: string | undefined
  onValueChange: (value: number) => void
}

/** What a text row for a text setting needs. */
export interface TextField {
  label: string
  value: string
  error: string | undefined
  maxLength: number | undefined
  onChange: (value: string) => void
}

/** The rows of one part of a form, each bound to its field by name. */
export interface FieldBinder<T> {
  number: (name: KeysOf<T, number>, label?: string) => NumberField
  text: (name: KeysOf<T, string>) => TextField
  error: (name: keyof T & string) => string | undefined
}

/**
 * Binds rows to the fields of one part of a form, such as a place: each row gets its name, its value, its range or
 * length from the schema, what is wrong with it and how it changes.
 * @param value The part being edited.
 * @param onChange Takes the part with one field changed.
 * @param errors The form's errors, keyed by full path.
 * @param path Where the part is in the form, such as `zones.2`, or empty for the whole form.
 */
export default function useFieldBinder<T extends object>(
  value: T,
  onChange: (value: T) => void,
  errors: FormErrors,
  path: string
): FieldBinder<T> {
  const pathOf = (name: string) => (path ? `${path}.${name}` : name)
  const change = (name: string) => (next: unknown) =>
    onChange({ ...value, [name]: next })
  return {
    number: (name, label = fieldLabel(pathOf(name))) => ({
      label,
      value: value[name] as number,
      range: rangeAt(pathOf(name)),
      error: errors[pathOf(name)],
      onValueChange: change(name),
    }),
    text: (name) => ({
      label: fieldLabel(pathOf(name)),
      value: value[name] as string,
      error: errors[pathOf(name)],
      maxLength: ruleAt(pathOf(name))?.maxLength,
      onChange: change(name),
    }),
    error: (name) => errors[pathOf(name)],
  }
}
