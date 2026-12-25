/* SPDX-License-Identifier: GPL-3.0-or-later */

/** The keywords of a text in the API schema that a text box can enforce. */
export interface TextKeywords {
  minLength?: number
  maxLength?: number
  pattern?: string
}

/** A text box's own limits, as React takes them. */
export interface SchemaInputProps {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: string
}

const BARE_DASH_AT_CLASS_EDGE = /(?<=\[)-|(?<!\\)-(?=\])/g

/**
 * The limits of a text from the API schema as a text box's own: its length, whether it is needed and the pattern it
 * must match. A dash at the edge of a character class is escaped, as browsers read patterns in unicode sets mode.
 * @param keywords The text's schema keywords.
 */
export default function schemaInputProps({
  minLength,
  maxLength,
  pattern,
}: TextKeywords): SchemaInputProps {
  return {
    required: minLength ? true : undefined,
    minLength,
    maxLength,
    pattern: pattern?.replace(BARE_DASH_AT_CLASS_EDGE, '\\-'),
  }
}
