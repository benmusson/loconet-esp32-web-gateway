/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type Rule,
  type SchemaError,
  SchemaErrorType,
  schemaErrors,
} from '@loconet-web-gateway/api/rules'

import fieldPattern from '../fieldPattern'
import schemaMessage, { type SchemaWords, schemaPath } from '../schemaMessage'
import trimStrings from '../trimStrings'

/** What is wrong with a form, keyed by field path such as `zones.2.sensor`, in words to show beside the field. */
export type FormErrors = Record<string, string>

/** A form's value, its schema, its rules across fields and its fields' own words. */
export interface FormCheck<T> {
  rule: Rule
  value: T
  extra?: FormErrors
  words?: Record<string, SchemaWords>
}

const isValue = (option: Rule) => !option.check(null)

function expanded(error: SchemaError): SchemaError[] {
  const options = error.schema.anyOf?.filter(isValue) ?? []
  if (error.type !== SchemaErrorType.Union || options.length !== 1) {
    return [error]
  }
  const out: SchemaError[] = []
  options[0].errors(error.value, error.path, out)
  return out.flatMap(expanded)
}

/**
 * Everything wrong with a form, in words to show beside each field: the first way each field breaks the API schema,
 * once its texts lose the spaces round them, then the rules across fields the schema cannot state. A choice of a value
 * or nothing reports the fields inside the value.
 * @param check The value, its rule, the errors of the rules across fields and the words of fields that need their own.
 */
export default function formErrors<T>({
  rule,
  value,
  extra = {},
  words = {},
}: FormCheck<T>): FormErrors {
  const schema: FormErrors = {}
  const found = schemaErrors(rule, trimStrings(rule, value)).flatMap(expanded)
  for (const error of found) {
    const path = schemaPath(error)
    schema[path] ??= schemaMessage(error, words[fieldPattern(path)])
  }
  return { ...extra, ...schema }
}
