/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import { Card, Switch, useAsyncAction } from '@loconet-web-gateway/ui'
import { useEffect, useState } from 'react'
import GuestLock from '../../components/GuestLock'
import HoursEditor from '../../components/HoursEditor'
import ButtonsEditor from '../../features/settings/components/ButtonsEditor'
import SettingsTabs from '../../features/settings/components/SettingsTabs'
import TimetableEditor from '../../features/settings/components/TimetableEditor'
import TrackEditor from '../../features/settings/components/TrackEditor'
import TrainEditor from '../../features/settings/components/TrainEditor'
import UnsavedBar from '../../features/settings/components/UnsavedBar'
import isSameConfig from '../../features/settings/utils/isSameConfig'
import sectionForError, {
  type SettingsSection,
} from '../../features/settings/utils/sectionForError'
import useConfigDraft from '../../hooks/useConfigDraft'
import useSettings from '../../hooks/useSettings'
import {
  saveSettings,
  setDraftSaver,
  storeDraft,
  storedDraft,
} from '../../store'
import validateConfig from '../../utils/validateConfig'
import './settings.css'

let lastSection: SettingsSection = 'timetable'

const sections: { value: SettingsSection; label: string }[] = [
  { value: 'timetable', label: 'Timetable' },
  { value: 'track', label: 'Track' },
  { value: 'hours', label: 'Hours' },
  { value: 'train', label: 'Train' },
  { value: 'buttons', label: 'Buttons' },
  { value: 'guests', label: 'Guests' },
]

/**
 * Every train setting, one section at a time: the timetable, the track's zones and stations,
 * the opening hours, the train, its buttons and guest mode. Changes are kept until saved or discarded.
 */
export default function SettingsPage() {
  const settings = useSettings()
  const [draft, setDraft] = useConfigDraft(storedDraft())
  const [section, setSection] = useState<SettingsSection>(() => lastSection)
  const [tried, setTried] = useState(false)
  const save = useAsyncAction()

  const saved = settings.data?.config
  const dirty =
    draft !== null && saved !== undefined && !isSameConfig(draft, saved)

  useEffect(() => {
    if (draft === null || saved === undefined) return
    storeDraft(isSameConfig(draft, saved) ? null : draft)
  }, [draft, saved])

  if (!draft || !saved) return null
  if (saved.guest_mode) return <GuestLock config={saved} />

  const errors = validateConfig(draft)
  const problems = Object.keys(errors)
  const choose = (next: SettingsSection) => {
    lastSection = next
    setSection(next)
  }

  const submit = async () => {
    setTried(true)
    if (problems.length > 0) {
      choose(sectionForError(problems[0]))
      return false
    }
    const done = await save.run(async () => {
      await saveSettings(draft)
      storeDraft(null)
      setTried(false)
      return true
    })
    return done === true
  }
  setDraftSaver(submit)

  return (
    <div className="settings">
      <header>
        <h1 className="page-title">Settings</h1>
        <p className="page-intro">Changes take effect when you save them.</p>
      </header>
      <div className="settings-tabs">
        <SettingsTabs sections={sections} current={section} onChange={choose} />
      </div>
      <div
        id="settings-panel"
        role="tabpanel"
        aria-labelledby={`settings-tab-${section}`}
        className="settings-panel"
      >
        {section === 'timetable' && (
          <TimetableEditor
            timetable={draft.timetable}
            errors={errors}
            onChange={(timetable) => setDraft({ ...draft, timetable })}
          />
        )}
        {section === 'track' && (
          <TrackEditor config={draft} errors={errors} onChange={setDraft} />
        )}
        {section === 'train' && (
          <TrainEditor config={draft} errors={errors} onChange={setDraft} />
        )}
        {section === 'buttons' && (
          <ButtonsEditor
            buttons={draft.functions}
            errors={errors}
            onChange={(functions) => setDraft({ ...draft, functions })}
          />
        )}
        {section === 'hours' && (
          <HoursEditor
            hours={draft.hours}
            errors={errors}
            onChange={(hours) => setDraft({ ...draft, hours })}
          />
        )}
        {section === 'guests' && (
          <Card description="For when visitors are at the controls: they see only the station, the village and the train's buttons. Settings and the season's jobs are locked. To unlock, tap the lock at the top of the screen.">
            <Switch
              label="Guest mode"
              checked={draft.guest_mode}
              onCheckedChange={(guest_mode) =>
                setDraft({ ...draft, guest_mode })
              }
            />
          </Card>
        )}
      </div>
      <ErrorText error={save.error} />
      <UnsavedBar
        dirty={dirty}
        message={
          !dirty
            ? 'All changes saved'
            : tried && problems.length > 0
              ? `Fix ${problems.length === 1 ? 'the marked field' : `${problems.length} marked fields`} first`
              : 'Unsaved changes'
        }
        problem={tried && problems.length > 0}
        busy={save.busy}
        onSave={submit}
        onDiscard={() => {
          storeDraft(null)
          setDraft(saved)
          setTried(false)
        }}
      />
    </div>
  )
}
