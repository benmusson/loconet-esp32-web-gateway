/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ToggleGroup } from '@loconet-web-gateway/ui'

import type { AppTheme } from '../../theme'

export interface ThemePickerProps {
  theme: AppTheme
  onThemeChange: (theme: AppTheme) => void
}

/**
 * Buttons to pick the light, dark or Christmas theme.
 */
export default function ThemePicker({
  theme,
  onThemeChange,
}: ThemePickerProps) {
  return (
    <ToggleGroup
      size="sm"
      iconOnly
      aria-label="Theme"
      value={theme}
      onValueChange={onThemeChange}
      items={[
        { value: 'light', label: 'Light theme', icon: 'sun' },
        { value: 'dark', label: 'Dark theme', icon: 'moon' },
        { value: 'christmas', label: 'Christmas theme', icon: 'treePine' },
      ]}
    />
  )
}
