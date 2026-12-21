/* SPDX-License-Identifier: GPL-3.0-or-later */
import '@loconet-web-gateway/ui/theme.css'
import '@loconet-web-gateway/common/christmas.css'
import './theme/victorian.css'
import { EXTRA_THEMES } from '@loconet-web-gateway/common'
import { initTheme } from '@loconet-web-gateway/ui'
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
