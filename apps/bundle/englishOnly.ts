/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Plugin } from 'vite'

const STRING_TABLE =
  /react-(aria|stately)[\\/]dist[\\/].*[\\/]intlStrings\.mjs$/
const LOCALE_IMPORT = /^import (\S+) from "\.\.\/intl\/[^/]+\/([\w-]+)\.mjs";$/
const LOCALE_ENTRY = /^\s*"[\w-]+": (\S+?),?$/
const KEPT_LOCALE = 'en-US'

/**
 * Keeps only the English strings of React Aria's and React Stately's controls; both apps are in English, and the
 * other 33 languages are most of the controls' code.
 */
export default function englishOnly(): Plugin {
  return {
    name: 'english-only',
    enforce: 'pre',
    transform(code, id) {
      if (!STRING_TABLE.test(id)) return null
      const dropped = new Set<string>()
      const imports = code.split('\n').filter((line) => {
        const found = LOCALE_IMPORT.exec(line)
        if (!found || found[2] === KEPT_LOCALE) return true
        dropped.add(found[1])
        return false
      })
      const lines = imports.filter((line) => {
        const found = LOCALE_ENTRY.exec(line)
        return !found || !dropped.has(found[1])
      })
      return { code: lines.join('\n'), map: null }
    },
  }
}
