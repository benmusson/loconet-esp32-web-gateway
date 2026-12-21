/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { SettingsSection } from '../../utils/sectionForError'
import './settingsTabs.css'

export interface SettingsTabsProps {
  sections: { value: SettingsSection; label: string }[]
  current: SettingsSection
  onChange: (section: SettingsSection) => void
}

/**
 * The settings sections as tabs.
 */
export default function SettingsTabs({
  sections,
  current,
  onChange,
}: SettingsTabsProps) {
  return (
    <div className="settings-tab-list" role="tablist" aria-label="Settings">
      {sections.map((section) => (
        <button
          key={section.value}
          id={`settings-tab-${section.value}`}
          type="button"
          role="tab"
          aria-selected={section.value === current}
          aria-controls="settings-panel"
          className="settings-tab"
          onClick={() => onChange(section.value)}
        >
          {section.label}
        </button>
      ))}
    </div>
  )
}
