/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode, RefObject } from 'react'

import FieldRow from '../FieldRow'
import './textFieldRow.css'

export interface TextFieldRowProps {
  label?: ReactNode
  leading?: ReactNode
  detail?: ReactNode
  error?: ReactNode
  value: string
  placeholder?: string
  maxLength?: number
  kind?: 'text' | 'address'
  align?: 'start' | 'end'
  inputLabel?: string
  inputRef?: RefObject<HTMLInputElement | null>
  onChange: (value: string) => void
  onCommit?: () => void
  children?: ReactNode
}

const ADDRESS = {
  inputMode: 'url',
  autoCapitalize: 'none',
  autoCorrect: 'off',
  spellCheck: false,
} as const

/**
 * A list row with a text box: its name at the start and the text at the end. A value the app chose rather than the
 * user is passed as the `placeholder` with an empty `value`, so it reads as a default and the first keystroke
 * replaces it. An `address`, such as a host name or IP address, gets the URL keyboard without capitals or
 * corrections. `onCommit` runs when the box loses focus or Return is pressed; `children` stand after the box.
 */
export default function TextFieldRow({
  label,
  leading,
  detail,
  error,
  value,
  placeholder,
  maxLength,
  kind = 'text',
  align = 'end',
  inputLabel,
  inputRef,
  onChange,
  onCommit,
  children,
}: TextFieldRowProps) {
  return (
    <FieldRow label={label} leading={leading} detail={detail} error={error}>
      <input
        ref={inputRef}
        className="ui-text-field"
        data-align={align}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete="off"
        enterKeyHint="done"
        aria-label={inputLabel}
        aria-invalid={error ? true : undefined}
        {...(kind === 'address' ? ADDRESS : {})}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onCommit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
      />
      {children}
    </FieldRow>
  )
}
