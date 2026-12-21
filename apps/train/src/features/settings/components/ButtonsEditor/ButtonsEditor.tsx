/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainFunction } from '@loconet-web-gateway/api'
import { Button, Card, Field, Input, Switch } from '@loconet-web-gateway/ui'

import NumberField from '../../../../components/NumberField'
import {
  BUTTON_LABEL_LENGTH,
  BUTTON_LIMIT,
  FUNCTION_NUMBERS,
  RANGES,
} from '../../../../utils/configLimits'
import replaceAt from '../../../../utils/replaceAt'
import type { ConfigErrors } from '../../../../utils/validateConfig'

export interface ButtonsEditorProps {
  buttons: TrainFunction[]
  errors: ConfigErrors
  onChange: (buttons: TrainFunction[]) => void
}

/**
 * The extra buttons shown on the home screen beside the lights, for locos that have more.
 */
export default function ButtonsEditor({
  buttons,
  errors,
  onChange,
}: ButtonsEditorProps) {
  const update = (index: number, button: TrainFunction) =>
    onChange(replaceAt(buttons, index, button))
  const used = new Set(buttons.map((button) => button.number))
  const free = FUNCTION_NUMBERS.find((number) => !used.has(number))

  return (
    <Card description="Extra buttons on the home screen beside the lights, for locos with more, such as a sound. Hold buttons work only while pressed.">
      {buttons.map((button, index) => {
        const path = `functions.${index}`
        return (
          <div key={`${path}-${button.number}`} className="button-editor">
            <div className="field-row">
              <Field label="Label" error={errors[`${path}.label`]}>
                <Input
                  value={button.label}
                  maxLength={BUTTON_LABEL_LENGTH}
                  aria-invalid={errors[`${path}.label`] ? true : undefined}
                  onChange={(event) =>
                    update(index, { ...button, label: event.target.value })
                  }
                />
              </Field>
              <NumberField
                label="Button on the train"
                value={button.number}
                {...RANGES.functionNumber}
                error={errors[`${path}.number`]}
                onValueChange={(number) => update(index, { ...button, number })}
              />
            </div>
            <div className="button-editor-actions">
              <Switch
                label="Hold to use"
                checked={button.momentary}
                onCheckedChange={(momentary) =>
                  update(index, { ...button, momentary })
                }
              />
              <Button
                size="sm"
                variant="ghost"
                icon="trash"
                onClick={() =>
                  onChange(buttons.filter((_, at) => at !== index))
                }
              >
                Remove
              </Button>
            </div>
          </div>
        )
      })}
      {buttons.length < BUTTON_LIMIT && free !== undefined && (
        <div>
          <Button
            icon="plus"
            onClick={() =>
              onChange([
                ...buttons,
                { number: free, label: `Button ${free}`, momentary: false },
              ])
            }
          >
            Add button
          </Button>
        </div>
      )}
    </Card>
  )
}
