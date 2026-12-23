/* SPDX-License-Identifier: GPL-3.0-or-later */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import gatewayProxy from '../bundle/gatewayProxy'

export default defineConfig({
  base: '/station/',
  plugins: [react()],
  server: { proxy: gatewayProxy() },
})
