import { Button, Card, Field, Input, Switch } from '@esp32-web/ui'
import type { TrainFunction } from '@loconet-gateway/api'

import type { ConfigErrors } from '../../utils/validateConfig'
import NumberField from '../NumberField'

export interface ButtonsEditorProps {
  buttons: TrainFunction[]
  errors: ConfigErrors
  onChange: (buttons: TrainFunction[]) => void
}

const BUTTON_LIMIT = 8

/**
 * The extra buttons shown on the home screen, such as a bell or a whistle.
 */
export default function ButtonsEditor({
  buttons,
  errors,
  onChange,
}: ButtonsEditorProps) {
  const update = (index: number, button: TrainFunction) =>
    onChange(buttons.map((current, at) => (at === index ? button : current)))
  const used = new Set(buttons.map((button) => button.number))
  const free = Array.from({ length: 29 }, (_, number) => number).find(
    (number) => !used.has(number)
  )

  return (
    <Card description="Extra buttons on the home screen, such as a bell or a whistle. Hold buttons work only while pressed.">
      {buttons.map((button, index) => {
        const path = `functions.${index}`
        return (
          <div key={`${path}-${button.number}`} className="button-editor">
            <div className="field-row">
              <Field label="Label" error={errors[`${path}.label`]}>
                <Input
                  value={button.label}
                  maxLength={15}
                  aria-invalid={errors[`${path}.label`] ? true : undefined}
                  onChange={(event) =>
                    update(index, { ...button, label: event.target.value })
                  }
                />
              </Field>
              <NumberField
                label="Button on the train"
                value={button.number}
                min={0}
                max={28}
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
