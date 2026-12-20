import '@esp32-web/ui/theme.css'
import './theme/christmas.css'
import { initTheme } from '@esp32-web/ui'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './components/App'
import { EXTRA_THEMES, THEME_KEY } from './theme'

initTheme(THEME_KEY, EXTRA_THEMES)

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
