import type { KeyboardEvent } from 'react'

import type { SettingsSection } from '../../utils/sectionForError'
import './settingsTabs.css'

export interface SettingsTabsProps {
  sections: { value: SettingsSection; label: string }[]
  current: SettingsSection
  onChange: (section: SettingsSection) => void
}

/**
 * The settings sections as tabs. Left and right arrow keys move between them.
 */
export default function SettingsTabs({
  sections,
  current,
  onChange,
}: SettingsTabsProps) {
  const move = (event: KeyboardEvent, index: number) => {
    const step =
      event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (step === 0) return
    event.preventDefault()
    const next = sections[(index + step + sections.length) % sections.length]
    onChange(next.value)
    document.getElementById(`settings-tab-${next.value}`)?.focus()
  }
  return (
    <div className="settings-tab-list" role="tablist" aria-label="Settings">
      {sections.map((section, index) => (
        <button
          key={section.value}
          id={`settings-tab-${section.value}`}
          type="button"
          role="tab"
          aria-selected={section.value === current}
          aria-controls="settings-panel"
          tabIndex={section.value === current ? 0 : -1}
          className="settings-tab"
          onClick={() => onChange(section.value)}
          onKeyDown={(event) => move(event, index)}
        >
          {section.label}
        </button>
      ))}
    </div>
  )
}
