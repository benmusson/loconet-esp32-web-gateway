/* SPDX-License-Identifier: GPL-3.0-or-later */

/** The error types the API's schemas can raise, numbered as TypeBox's ValueErrorType numbers them. */
export const SchemaErrorType = {
  ArrayMaxItems: 2,
  ArrayMinItems: 4,
  Array: 6,
  Boolean: 14,
  IntegerMaximum: 24,
  IntegerMinimum: 25,
  Integer: 27,
  Literal: 32,
  Null: 35,
  NumberMaximum: 38,
  NumberMinimum: 39,
  Number: 41,
  ObjectRequiredProperty: 45,
  Object: 46,
  StringMaxLength: 51,
  StringMinLength: 52,
  StringPattern: 53,
  String: 54,
  Union: 62,
} as const

export type SchemaErrorType =
  (typeof SchemaErrorType)[keyof typeof SchemaErrorType]
