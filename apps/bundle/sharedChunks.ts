/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CodeSplittingGroup } from 'rolldown'
import { build, type InlineConfig, type Plugin, type Rollup } from 'vite'

type Bundle = Rollup.OutputBundle
type Chunk = Rollup.OutputChunk

const chunksOf = (bundle: Bundle) =>
  Object.values(bundle).filter((file): file is Chunk => file.type === 'chunk')

function loadedAtStart(bundle: Bundle, entry: Chunk): Set<Chunk> {
  const byFile = new Map(
    chunksOf(bundle).map((chunk) => [chunk.fileName, chunk])
  )
  const loaded = new Set<Chunk>()
  const waiting = [entry]
  while (waiting.length > 0) {
    const chunk = waiting.pop() as Chunk
    if (loaded.has(chunk)) continue
    loaded.add(chunk)
    for (const file of chunk.imports) {
      const imported = byFile.get(file)
      if (imported) waiting.push(imported)
    }
  }
  return loaded
}

function planGroups(bundle: Bundle, first: string, second: string) {
  const entry = (name: string) =>
    chunksOf(bundle).find((chunk) => chunk.isEntry && chunk.name === name)
  const firstEntry = entry(first)
  const secondEntry = entry(second)
  const plan = new Map<string, string>()
  if (!firstEntry || !secondEntry) return plan
  const firstLoads = loadedAtStart(bundle, firstEntry)
  for (const chunk of firstLoads) {
    for (const id of chunk.moduleIds) plan.set(id, chunk.name)
  }
  for (const chunk of loadedAtStart(bundle, secondEntry)) {
    if (chunk === secondEntry || firstLoads.has(chunk)) continue
    for (const id of chunk.moduleIds) plan.set(id, 'kit')
  }
  return plan
}

/**
 * Puts what the second app loads at start and the first only on later pages into one chunk. Left to itself, the
 * bundler makes a chunk for every mix of pages that shares code, and the second app would start with a dozen
 * requests. A first build without writing finds those chunks; what both apps load at start stays in the bundler's
 * own shared chunk.
 * @param config The build, without the groups.
 * @param first The app whose first load must stay as it is, such as train.
 * @param second The other app, such as station.
 * @returns The group for the real build.
 */
export default async function sharedChunks(
  config: InlineConfig,
  first: string,
  second: string
): Promise<CodeSplittingGroup[]> {
  let plan = new Map<string, string>()
  const planner: Plugin = {
    name: 'plan-shared-chunks',
    generateBundle(_, bundle) {
      plan = planGroups(bundle, first, second)
    },
  }
  await build({
    ...config,
    configFile: false,
    logLevel: 'silent',
    plugins: [...(config.plugins ?? []), planner],
    build: { ...config.build, write: false },
  })
  return [
    {
      debugName: 'shared',
      name: (id: string) => plan.get(id) ?? null,
      includeDependenciesRecursively: false,
    },
  ]
}
