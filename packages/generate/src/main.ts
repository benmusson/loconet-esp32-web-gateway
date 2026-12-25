/* SPDX-License-Identifier: GPL-3.0-or-later */
import { join } from 'node:path'

import { apiFiles } from './apiFiles'
import { stampHash } from './inputHash'
import { generatedFolder, repositoryRoot } from './repository'
import { type Files, syncFiles, writeIfChanged } from './syncFiles'
import { webFiles, webFolders } from './webFiles'

const generated = join(repositoryRoot, generatedFolder)
const changed: string[] = []

function sync(folder: string, files: Files) {
  const paths = syncFiles(join(generated, folder), files)
  changed.push(...paths.map((path) => `${folder}/${path}`))
}

function write(path: string, text: string) {
  if (writeIfChanged(join(generated, path), text)) changed.push(path)
}

const apiHash = stampHash('api')
const webHash = stampHash('web')

const api = apiFiles(apiHash)
sync('c', api.c)
sync('ts', api.ts)
write('openapi.json', api.openApi)
const web = await webFiles()
for (const folder of webFolders) sync(`web/${folder}`, web[folder])
write('api.sha256', `${apiHash}\n`)
write('web.sha256', `${webHash}\n`)

console.log(
  changed.length === 0
    ? `${generatedFolder}/ is up to date`
    : changed.map((path) => `updated ${generatedFolder}/${path}`).join('\n')
)
