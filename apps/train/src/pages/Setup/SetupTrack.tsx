import { Button, Card, useAsyncAction } from '@esp32-web/ui'
import { ErrorText } from '@loconet-gateway/common'

import NumberField from '../../components/NumberField'
import useTrain from '../../hooks/useTrain'
import { turnPowerOn } from '../../store'
import type { SetupStepProps } from './setupStep'

/**
 * Setup step 2: put the train on the track and switch the track power on. The train number and
 * speed are under Advanced.
 */
export default function SetupTrack({
  config,
  errors,
  onChange,
}: SetupStepProps) {
  const power = useTrain((state) => state.power.state)
  const { busy, error, run } = useAsyncAction()
  return (
    <>
      <p className="setup-intro">
        Set the train on the rails anywhere on the loop, with its lights facing
        the way it should go.
      </p>
      <Card>
        {power === 'on' ? (
          <p className="setup-ok">The track power is on.</p>
        ) : (
          <div className="setup-row">
            <p className="setup-warn">The track power is off.</p>
            <Button
              variant="primary"
              icon="power"
              disabled={busy}
              onClick={() => run(turnPowerOn)}
            >
              Turn it on
            </Button>
          </div>
        )}
        <details className="setup-advanced">
          <summary>Advanced</summary>
          <div className="field-row">
            <NumberField
              label="Train number"
              hint="The address set in the train."
              value={config.address}
              min={0}
              max={9999}
              error={errors.address}
              onValueChange={(address) => onChange({ ...config, address })}
            />
            <NumberField
              label="Running speed"
              hint="0 to 126"
              value={config.cruise_speed}
              min={0}
              max={126}
              error={errors.cruise_speed}
              onValueChange={(cruise_speed) =>
                onChange({ ...config, cruise_speed })
              }
            />
          </div>
        </details>
        <ErrorText error={error} />
      </Card>
    </>
  )
}
