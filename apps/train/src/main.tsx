/* SPDX-License-Identifier: GPL-3.0-or-later */
import '@esp32-web/ui/theme.css'
import '@loconet-gateway/common/christmas.css'
import './theme/victorian.css'
import { initTheme } from '@esp32-web/ui'
import { EXTRA_THEMES } from '@loconet-gateway/common'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App, { THEME_KEY } from './features/shell/components/App'

initTheme(THEME_KEY, EXTRA_THEMES, 'christmas')

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
