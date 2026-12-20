import { Card, Checkbox } from '@esp32-web/ui'

import type { SetupStepProps } from './SetupZones'

/**
 * Setup step 4: choose guest mode before saving.
 */
export default function SetupFinish({ config, onChange }: SetupStepProps) {
  const stations = config.zones.filter((zone) => zone.station).length
  return (
    <>
      <p className="setup-intro">
        {config.zones.length} zones, {stations}{' '}
        {stations === 1 ? 'station' : 'stations'}. You can change everything
        later in Settings.
      </p>
      <Card title="Guest mode">
        <Checkbox
          label="Hide the settings from visitors"
          checked={config.guest_mode}
          onCheckedChange={(guest_mode) => onChange({ ...config, guest_mode })}
        />
      </Card>
    </>
  )
}
