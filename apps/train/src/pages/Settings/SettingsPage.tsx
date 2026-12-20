import { Card, Checkbox, ToggleGroup, useAsyncAction } from '@esp32-web/ui'
import { ErrorText } from '@loconet-gateway/common'
import { useState } from 'react'

import ButtonsEditor from '../../components/ButtonsEditor'
import GuestLock from '../../components/GuestLock'
import ScheduleEditor from '../../components/ScheduleEditor'
import TrackEditor from '../../components/TrackEditor'
import TrainEditor from '../../components/TrainEditor'
import UnsavedBar from '../../components/UnsavedBar'
import useConfigDraft from '../../hooks/useConfigDraft'
import useSettings from '../../hooks/useSettings'
import { saveSettings } from '../../store'
import isSameConfig from '../../utils/isSameConfig'
import sectionForError, {
  type SettingsSection,
} from '../../utils/sectionForError'
import validateConfig from '../../utils/validateConfig'
import './settings.css'

const sections: { value: SettingsSection; label: string }[] = [
  { value: 'track', label: 'Track' },
  { value: 'train', label: 'Train' },
  { value: 'buttons', label: 'Buttons' },
  { value: 'show', label: 'Show' },
  { value: 'guests', label: 'Guests' },
]

/**
 * Every train setting, one section at a time: the track's zones, the train, its buttons, the
 * daily show and guest mode. Changes are kept until saved or discarded.
 */
export default function SettingsPage() {
  const settings = useSettings()
  const [draft, setDraft] = useConfigDraft()
  const [section, setSection] = useState<SettingsSection>('track')
  const [tried, setTried] = useState(false)
  const save = useAsyncAction()

  const saved = settings.data?.config
  if (!draft || !saved) return null
  if (saved.guest_mode) return <GuestLock config={saved} />

  const errors = validateConfig(draft)
  const problems = Object.keys(errors)
  const dirty = !isSameConfig(draft, saved)

  const submit = () => {
    setTried(true)
    if (problems.length > 0) {
      setSection(sectionForError(problems[0]))
      return
    }
    save.run(async () => {
      await saveSettings(draft)
      setTried(false)
    })
  }

  return (
    <div className="settings">
      <header>
        <h1 className="page-title">Settings</h1>
        <p className="page-intro">Changes take effect when you save them.</p>
      </header>
      <div className="settings-tabs">
        <ToggleGroup
          block
          aria-label="Settings section"
          value={section}
          onValueChange={setSection}
          items={sections}
        />
      </div>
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
      {section === 'show' && (
        <ScheduleEditor
          schedule={draft.schedule}
          errors={errors}
          onChange={(schedule) => setDraft({ ...draft, schedule })}
        />
      )}
      {section === 'guests' && (
        <Card
          title="Guest mode"
          description="For when visitors run the show: only the show, the map and the train's buttons are shown. Settings and the season's jobs are locked."
        >
          <Checkbox
            label="Guest mode"
            checked={draft.guest_mode}
            onCheckedChange={(guest_mode) => setDraft({ ...draft, guest_mode })}
          />
        </Card>
      )}
      <ErrorText error={save.error} />
      {dirty && (
        <UnsavedBar
          message={
            tried && problems.length > 0
              ? `Fix ${problems.length === 1 ? 'the marked field' : `${problems.length} marked fields`} first`
              : 'Unsaved changes'
          }
          problem={tried && problems.length > 0}
          busy={save.busy}
          onSave={submit}
          onDiscard={() => {
            setDraft(saved)
            setTried(false)
          }}
        />
      )}
    </div>
  )
}
