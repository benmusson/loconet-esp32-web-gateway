import {
  Alert,
  Button,
  Card,
  Checkbox,
  Section,
  useAsyncAction,
} from '@esp32-web/ui'
import type { TrainConfig, TrainZone } from '@loconet-gateway/api'
import { ErrorText } from '@loconet-gateway/common'
import { useState } from 'react'

import ButtonsEditor from '../../components/ButtonsEditor'
import GuestLock from '../../components/GuestLock'
import ScheduleEditor from '../../components/ScheduleEditor'
import TrainEditor from '../../components/TrainEditor'
import ZoneEditor from '../../components/ZoneEditor'
import useConfigDraft from '../../hooks/useConfigDraft'
import useSettings from '../../hooks/useSettings'
import { saveSettings } from '../../store'
import newZone from '../../utils/newZone'
import numberedZones from '../../utils/numberedZones'
import validateConfig from '../../utils/validateConfig'
import './settings.css'

const ZONE_LIMIT = 8

/**
 * Every train setting: zones, the train, its buttons, the daily show and guest mode.
 */
export default function SettingsPage() {
  const settings = useSettings()
  const [draft, setDraft] = useConfigDraft()
  const [checked, setChecked] = useState(false)
  const [saved, setSaved] = useState(false)
  const save = useAsyncAction()

  if (!draft || !settings.data) return null
  if (settings.data.config.guest_mode) {
    return <GuestLock config={settings.data.config} />
  }

  const errors = checked ? validateConfig(draft) : {}
  const change = (config: TrainConfig) => {
    setDraft(config)
    setSaved(false)
  }
  const changeZone = (index: number, zone: TrainZone) =>
    change({
      ...draft,
      zones: draft.zones.map((current, at) => (at === index ? zone : current)),
    })

  const submit = () => {
    setChecked(true)
    if (Object.keys(validateConfig(draft)).length > 0) return
    save.run(async () => {
      await saveSettings(draft)
      setSaved(true)
    })
  }

  return (
    <div className="settings">
      <h1 className="page-title">Settings</h1>
      <Section
        title="Zones"
        description="The train passes them in this order. Each zone has a sensor that reports the train."
      >
        {numberedZones(draft.zones).map(({ zone, number }) => (
          <ZoneEditor
            key={number}
            zone={zone}
            number={number}
            errors={errors}
            onChange={(next) => changeZone(number - 1, next)}
          />
        ))}
        <div className="settings-zone-actions">
          {draft.zones.length < ZONE_LIMIT && (
            <Button
              icon="plus"
              onClick={() =>
                change({
                  ...draft,
                  zones: [...draft.zones, newZone(draft.zones)],
                })
              }
            >
              Add zone
            </Button>
          )}
          {draft.zones.length > 1 && (
            <Button
              variant="ghost"
              icon="trash"
              onClick={() =>
                change({ ...draft, zones: draft.zones.slice(0, -1) })
              }
            >
              Remove zone {draft.zones.length}
            </Button>
          )}
        </div>
      </Section>
      <TrainEditor config={draft} errors={errors} onChange={change} />
      <ButtonsEditor
        buttons={draft.functions}
        errors={errors}
        onChange={(functions) => change({ ...draft, functions })}
      />
      <ScheduleEditor
        schedule={draft.schedule}
        errors={errors}
        onChange={(schedule) => change({ ...draft, schedule })}
      />
      <Card title="Guest mode">
        <Checkbox
          label="Hide the settings from visitors"
          checked={draft.guest_mode}
          onCheckedChange={(guest_mode) => change({ ...draft, guest_mode })}
        />
      </Card>
      <div className="settings-save">
        {Object.keys(errors).length > 0 && (
          <Alert tone="warning" title="Some settings need fixing">
            They are marked above.
          </Alert>
        )}
        {saved && <Alert tone="success" title="Saved" />}
        <ErrorText error={save.error} />
        <Button
          size="lg"
          variant="primary"
          block
          disabled={save.busy}
          onClick={submit}
        >
          Save settings
        </Button>
      </div>
    </div>
  )
}
