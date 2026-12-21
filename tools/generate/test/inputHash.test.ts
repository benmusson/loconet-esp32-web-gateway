import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { inputHash, readInputs } from '../src/inputHash'

const sha256 = (text: string) => createHash('sha256').update(text).digest('hex')

function folderWith(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'input-hash-'))
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  return root
}

const cmakeFound =
  spawnSync('cmake', ['--version'], { stdio: 'ignore' }).status === 0
const cmakeScript = fileURLToPath(
  new URL('../cmake/inputHash.cmake', import.meta.url)
)

describe('inputHash', () => {
  const root = folderWith({
    'src/b.ts': 'b',
    'src/a/z.ts': 'z',
    'src/.hidden': 'hidden',
    'src/.cache/c.ts': 'c',
    'index.html': 'html',
    'other/x.ts': 'x',
    'inputs.txt': 'src\nindex.html\n\nmissing\nsrc\n',
  })
  const entries = readInputs(join(root, 'inputs.txt'))

  it('hashes the sorted lines of content hash and path', () => {
    const manifest = [
      `${sha256('html')} index.html\n`,
      `${sha256('z')} src/a/z.ts\n`,
      `${sha256('b')} src/b.ts\n`,
    ].join('')
    expect(inputHash(root, entries)).toBe(sha256(manifest))
  })
  it('reads one entry per line and skips blank lines', () => {
    expect(entries).toEqual(['src', 'index.html', 'missing', 'src'])
  })
  it('changes when a file changes', () => {
    const before = inputHash(root, entries)
    writeFileSync(join(root, 'src/b.ts'), 'changed')
    expect(inputHash(root, entries)).not.toBe(before)
    writeFileSync(join(root, 'src/b.ts'), 'b')
  })
  it.skipIf(!cmakeFound)('gives the same hash as CMake', () => {
    const result = spawnSync(
      'cmake',
      [
        `-DROOT=${root}`,
        `-DINPUTS=${join(root, 'inputs.txt')}`,
        '-P',
        cmakeScript,
      ],
      { encoding: 'utf8' }
    )
    expect(result.stderr.trim()).toBe(inputHash(root, entries))
  })
})
