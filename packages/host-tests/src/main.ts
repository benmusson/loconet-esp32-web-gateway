/* SPDX-License-Identifier: GPL-3.0-or-later */
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import checkContract from './checkContract'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const build = join(root, 'build', 'host')
const source = join(root, 'firmware', 'test')
const configureArguments = process.argv.slice(2)

const installed = (command: string) =>
  spawnSync(command, ['--version'], { stdio: 'ignore' }).status === 0

function missingTools(): string[] {
  return [
    ...(installed('cmake') ? [] : ['cmake']),
    ...(['cc', 'gcc', 'clang'].some(installed)
      ? []
      : ['a C compiler (gcc or clang)']),
  ]
}

function exitOnFailure(status: number | null): void {
  if (status !== 0) process.exit(status ?? 1)
}

function run(command: string, args: string[] = []): void {
  exitOnFailure(
    spawnSync(command, args, { cwd: root, stdio: 'inherit' }).status
  )
}

function output(command: string): string {
  const result = spawnSync(command, [], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  exitOnFailure(result.status)
  return result.stdout
}

function builtFromElsewhere(): boolean {
  const cache = join(build, 'CMakeCache.txt')
  if (!existsSync(cache)) return false
  const home = readFileSync(cache, 'utf8').match(
    /^CMAKE_HOME_DIRECTORY:INTERNAL=(.*)$/m
  )?.[1]
  return home !== undefined && home !== source.replaceAll('\\', '/')
}

const missing = missingTools()
if (missing.length > 0) {
  console.error(
    `The host tests need ${missing.join(' and ')}. On Windows, run them in WSL or a Linux container.`
  )
  process.exit(1)
}

run('cmake', [
  '-S',
  source,
  '-B',
  build,
  ...(builtFromElsewhere() ? ['--fresh'] : []),
  ...configureArguments,
])
run('cmake', ['--build', build, '-j'])
run(join(build, 'gateway_tests'))
run(join(build, 'conformance'), [join(source, 'vectors')])
run(join(build, 'fuzz_regress'), [
  join(source, 'fuzz', 'corpus'),
  join(source, 'fuzz', 'regressions'),
])
const { matched, failures } = checkContract(
  JSON.parse(output(join(build, 'contract_fixtures')))
)
for (const failure of failures) console.error(failure)
console.log(
  `${matched} of ${matched + failures.length} fixtures match the API schemas`
)
process.exit(failures.length === 0 ? 0 : 1)
