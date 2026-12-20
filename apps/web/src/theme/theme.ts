import type { BaseTheme } from '@esp32-web/ui'

export const THEME_KEY = 'loconet-gateway-theme'
export const EXTRA_THEMES = ['christmas'] as const
export type AppTheme = BaseTheme | (typeof EXTRA_THEMES)[number]
