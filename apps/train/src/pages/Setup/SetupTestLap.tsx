import TestLap from '../../components/TestLap'
import { saveSettings } from '../../store'
import type { SetupStepProps } from './SetupZones'

/**
 * Setup step 3: save the zones, drive the train once round and tick off each zone as its
 * detector answers, so a wrong address shows up before the show.
 */
export default function SetupTestLap({ config }: SetupStepProps) {
  return (
    <>
      <p className="setup-intro">
        This saves your zones and drives the train once round at cruise speed.
        Each zone gets a tick when its detector sees the train.
      </p>
      <TestLap config={config} beforeStart={() => saveSettings(config)} />
    </>
  )
}
