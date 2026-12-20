import { Field, Input } from '@esp32-web/ui'

export interface NumberFieldProps {
  label: string
  value: number
  error?: string
  hint?: string
  min?: number
  max?: number
  onValueChange: (value: number) => void
}

/**
 * A labelled whole-number input. An empty input gives NaN, which validation reports.
 */
export default function NumberField({
  label,
  value,
  error,
  hint,
  min,
  max,
  onValueChange,
}: NumberFieldProps) {
  return (
    <Field label={label} error={error} hint={hint}>
      <Input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={Number.isNaN(value) ? '' : value}
        aria-invalid={error ? true : undefined}
        onChange={(event) =>
          onValueChange(
            event.target.value === '' ? Number.NaN : Number(event.target.value)
          )
        }
      />
    </Field>
  )
}
