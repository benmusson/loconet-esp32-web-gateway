import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const build = join(root, 'build', 'host')
const compilers = ['cc', 'gcc', 'clang']

const found = (command: string) =>
  spawnSync(command, ['--version'], { stdio: 'ignore' }).status === 0

function run(command: string, args: string[]) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

function output(command: string, args: string[]): string {
  const result = spawnSync(command, args, { cwd: root, encoding: 'utf8' })
  if (result.status !== 0) {
    process.stderr.write(result.stderr)
    process.exit(result.status ?? 1)
  }
  return result.stdout
}

const missing = [
  ...(found('cmake') ? [] : ['cmake']),
  ...(compilers.some(found) ? [] : ['a C compiler (gcc or clang)']),
]
if (missing.length > 0) {
  console.error(
    `The host tests need ${missing.join(' and ')}. On Windows, run them in WSL or a Linux container.`
  )
  process.exit(1)
}

run('cmake', ['-S', 'test', '-B', build])
run('cmake', ['--build', build, '-j'])
run(join(build, 'gateway_tests'), [])
const fixtures = join(root, 'build', 'fixtures.json')
mkdirSync(join(root, 'build'), { recursive: true })
writeFileSync(fixtures, output(join(build, 'contract_fixtures'), []))
run(process.execPath, [
  process.env.npm_execpath ?? 'npm',
  'run',
  'check-contract',
  '-w',
  '@loconet-gateway/api',
  '--',
  fixtures,
])
