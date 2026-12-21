/* SPDX-License-Identifier: GPL-3.0-or-later */
import useMediaQuery from '../../hooks/useMediaQuery'
import { FINE_POINTER_QUERY } from '../../utils/mediaQueries'
import MenuSelect from './MenuSelect'
import NativeSelect from './NativeSelect'
import './selectField.css'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectFieldProps {
  label: string
  value: string
  options: SelectOption[]
  className?: string
  onChange: (value: string) => void
}

/**
 * A choice of one from a list, showing the one chosen. On a touch screen it opens the system's
 * own picker; with a mouse or trackpad it opens a list under it, through React Aria, that also
 * works from the keyboard.
 */
export default function SelectField(props: SelectFieldProps) {
  const fine = useMediaQuery(FINE_POINTER_QUERY)
  return fine ? <MenuSelect {...props} /> : <NativeSelect {...props} />
}
