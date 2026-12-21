/* SPDX-License-Identifier: GPL-3.0-or-later */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const gateway = process.env.GATEWAY ?? 'http://loconet-gw.local'

export default defineConfig({
  base: '/station/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 8192,
    cssCodeSplit: false,
    modulePreload: false,
  },
  server: {
    proxy: {
      '/api/events': { target: gateway.replace(/^http/, 'ws'), ws: true },
      '/api': { target: gateway, changeOrigin: true },
      '/openapi.json': { target: gateway, changeOrigin: true },
    },
  },
})
