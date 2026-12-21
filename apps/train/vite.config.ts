/* SPDX-License-Identifier: GPL-3.0-or-later */
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const gateway = process.env.GATEWAY ?? 'http://loconet-gw.local'

const STYLESHEET = /\s*<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g

function loadStylesAfterPaint(html: string) {
  const hrefs = [...html.matchAll(STYLESHEET)].map(([, href]) => href)
  const loader = `<script>setTimeout(() => Promise.all(${JSON.stringify(hrefs)}.map((href) => new Promise((loaded) => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = href
      link.onload = link.onerror = loaded
      document.head.append(link)
    }))).then(() => bootDone('style')))</script>`
  return html.replace(STYLESHEET, '').replace('</body>', `${loader}</body>`)
}

/**
 * Lets the boot frame in index.html paint before the stylesheet arrives. WebKit holds the first paint for any
 * stylesheet or style preload the parser meets, so a script adds the stylesheet after parsing ends. The frame
 * stays over the app until the stylesheet and the app are both in.
 */
function paintBeforeStyles(): Plugin {
  return {
    name: 'paint-before-styles',
    transformIndexHtml: {
      order: 'post',
      handler: (html, { bundle }) =>
        bundle
          ? loadStylesAfterPaint(html)
          : html.replace(
              '</body>',
              "<script>bootDone('style')</script></body>"
            ),
    },
  }
}

export default defineConfig({
  plugins: [react(), paintBeforeStyles()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 8192,
    cssCodeSplit: false,
  },
  server: {
    proxy: {
      '/api/events': { target: gateway.replace(/^http/, 'ws'), ws: true },
      '/api': { target: gateway, changeOrigin: true },
      '/openapi.json': { target: gateway, changeOrigin: true },
    },
  },
})
