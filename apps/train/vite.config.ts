/* SPDX-License-Identifier: GPL-3.0-or-later */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import gatewayProxy from '../bundle/gatewayProxy'
import paintBeforeStyles from '../bundle/paintBeforeStyles'

export default defineConfig({
  plugins: [react(), paintBeforeStyles('/index.html')],
  server: { proxy: gatewayProxy() },
})
