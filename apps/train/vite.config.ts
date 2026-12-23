/* SPDX-License-Identifier: GPL-3.0-or-later */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import paintBeforeStyles from '../bundle/paintBeforeStyles'

const gateway = process.env.GATEWAY ?? 'http://loconet-gw.local'

export default defineConfig({
  plugins: [react(), paintBeforeStyles('/index.html')],
  server: {
    proxy: {
      '/api/events': { target: gateway.replace(/^http/, 'ws'), ws: true },
      '/api': { target: gateway, changeOrigin: true },
      '/openapi.json': { target: gateway, changeOrigin: true },
    },
  },
})
