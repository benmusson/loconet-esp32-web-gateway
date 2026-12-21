/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  statSync,
  utimesSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { readFiles, syncFiles, writeIfChanged } from '../src/syncFiles'

const emptyFolder = () => mkdtempSync(join(tmpdir(), 'sync-files-'))

describe('writeIfChanged', () => {
  it('leaves a file with the same content untouched', () => {
    const path = join(emptyFolder(), 'a.txt')
    writeFileSync(path, 'same')
    utimesSync(path, 1, 1)
    expect(writeIfChanged(path, 'same')).toBe(false)
    expect(statSync(path).mtimeMs).toBe(1000)
  })
  it('writes a changed file and creates its folder', () => {
    const path = join(emptyFolder(), 'deep', 'a.txt')
    expect(writeIfChanged(path, 'new')).toBe(true)
    expect(readFileSync(path, 'utf8')).toBe('new')
  })
})

describe('syncFiles', () => {
  it('writes what changed and deletes what is gone', () => {
    const folder = emptyFolder()
    mkdirSync(join(folder, 'assets'))
    writeFileSync(join(folder, 'assets', 'old.js'), 'old')
    writeFileSync(join(folder, 'index.html'), 'same')
    const changed = syncFiles(folder, {
      'index.html': 'same',
      'assets2/new.js': new Uint8Array([1, 2]),
    })
    expect(changed).toEqual(['assets/old.js', 'assets2/new.js'])
    expect(existsSync(join(folder, 'assets'))).toBe(false)
    expect(Object.keys(readFiles(folder)).sort()).toEqual([
      'assets2/new.js',
      'index.html',
    ])
  })
})
