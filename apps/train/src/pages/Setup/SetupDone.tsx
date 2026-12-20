import type { SetupStepProps } from './setupStep'

/**
 * Setup step 6: all set.
 */
export default function SetupDone({ config }: SetupStepProps) {
  const stops = config.zones.filter((zone) => zone.station).length
  return (
    <div className="setup-done">
      <p className="setup-done-mark" aria-hidden>
        ✦
      </p>
      <p className="setup-intro">
        {config.zones.length} places round the village, {stops}{' '}
        {stops === 1 ? 'stop' : 'stops'} for passengers. You can change any of
        it later in Settings.
      </p>
    </div>
  )
}
