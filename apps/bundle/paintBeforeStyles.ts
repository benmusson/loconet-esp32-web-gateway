/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Plugin } from 'vite'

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
 * @param page The page it applies to, such as /index.html or /train/index.html.
 */
export default function paintBeforeStyles(page: string): Plugin {
  return {
    name: 'paint-before-styles',
    transformIndexHtml: {
      order: 'post',
      handler: (html, { bundle, path }) =>
        path !== page
          ? html
          : bundle
            ? loadStylesAfterPaint(html)
            : html.replace(
                '</body>',
                "<script>bootDone('style')</script></body>"
              ),
    },
  }
}
