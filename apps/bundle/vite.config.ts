/* SPDX-License-Identifier: GPL-3.0-or-later */
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type InlineConfig } from 'vite'

import englishOnly from './englishOnly.ts'
import paintBeforeStyles from './paintBeforeStyles.ts'
import sharedChunks from './sharedChunks.ts'

const apps = fileURLToPath(new URL('..', import.meta.url))
const page = (app: string) => `${apps}${app}/index.html`

const config: InlineConfig = {
  root: apps,
  base: '/',
  publicDir: false,
  plugins: [englishOnly(), react(), paintBeforeStyles('/train/index.html')],
  build: {
    outDir: fileURLToPath(new URL('dist', import.meta.url)),
    assetsDir: 'assets',
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 8192,
    chunkSizeWarningLimit: 1024,
    modulePreload: { polyfill: false },
    rolldownOptions: {
      input: { train: page('train'), station: page('station') },
      preserveEntrySignatures: 'allow-extension',
    },
  },
}

/**
 * Builds the Christmas Train and the Command Station together, so the libraries and packages both load at start are
 * one set of files under /assets/, embedded once and cached once by a browser that opens both. Writes train/,
 * station/ and assets/ to bundle/dist.
 */
export default defineConfig(async () => {
  const groups = await sharedChunks(config, 'train', 'station')
  return {
    ...config,
    build: {
      ...config.build,
      rolldownOptions: {
        ...config.build?.rolldownOptions,
        output: { codeSplitting: { groups } },
      },
    },
  }
})
