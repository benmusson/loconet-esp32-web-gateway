/* SPDX-License-Identifier: GPL-3.0-or-later */
import '@loconet-web-gateway/ui/theme.css'
import './theme/palette.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './features/shell/components/App'

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
