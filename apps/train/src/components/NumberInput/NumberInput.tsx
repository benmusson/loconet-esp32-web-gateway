/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Input, type InputProps } from '@loconet-web-gateway/ui'

export interface NumberInputProps
  extends Omit<InputProps, 'type' | 'inputMode' | 'value' | 'onChange'> {
  value: number
  onValueChange: (value: number) => void
}

/**
 * A whole-number input. An empty input gives NaN, which validation reports.
 */
export default function NumberInput({
  value,
  onValueChange,
  ...rest
}: NumberInputProps) {
  return (
    <Input
      type="number"
      inputMode="numeric"
      value={Number.isNaN(value) ? '' : value}
      onChange={(event) =>
        onValueChange(
          event.target.value === '' ? Number.NaN : Number(event.target.value)
        )
      }
      {...rest}
    />
  )
}
