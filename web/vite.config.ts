import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// `npm run dev` serves the UI locally and forwards API calls and the event stream to
// a real gateway. Point it elsewhere with GATEWAY=http://192.168.1.124 npm run dev.
const gateway = process.env.GATEWAY ?? 'http://loconet-gw.local'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    // Everything is served from the ESP32: keep the file count low.
    assetsInlineLimit: 8192,
    cssCodeSplit: false,
  },
  server: {
    proxy: {
      '/api/events': { target: gateway.replace(/^http/, 'ws'), ws: true },
      '/api': { target: gateway, changeOrigin: true },
      '/openapi.json': { target: gateway, changeOrigin: true },
      '/docs': { target: gateway, changeOrigin: true },
    },
  },
})
