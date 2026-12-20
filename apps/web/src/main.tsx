import '@esp32-web/ui/theme.css'
import { initTheme } from '@esp32-web/ui'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App, { THEME_KEY } from './components/App'

initTheme(THEME_KEY)

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
