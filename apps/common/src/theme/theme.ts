/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { BaseTheme } from '@esp32-web/ui'

export const EXTRA_THEMES = ['christmas'] as const
export type AppTheme = BaseTheme | (typeof EXTRA_THEMES)[number]
