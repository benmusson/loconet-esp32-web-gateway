import { createReadStream, existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

import { contentType } from './contentTypes.ts'
import { type Mount, resolve } from './mounts.ts'
import { proxyRequest, proxyUpgrade } from './proxy.ts'

const port = Number(process.env.PORT ?? 4310)
const gateway = new URL(process.env.GATEWAY ?? 'http://localhost:5310')
const appDist = (app: string) =>
  fileURLToPath(new URL(`../../../${app}/dist/`, import.meta.url))

const mounts: Mount[] = [
  { prefix: '/', root: appDist('train') },
  { prefix: '/station/', root: appDist('station') },
]
const openApi = fileURLToPath(
  new URL('../../generated/openapi.json', import.meta.url)
)

const unbuilt = mounts.filter((mount) => !existsSync(`${mount.root}index.html`))
if (unbuilt.length) {
  console.error(
    `Build the apps first (npm run build): nothing in ${unbuilt.map((mount) => mount.root).join(', ')}`
  )
  process.exit(1)
}

const isGatewayPath = (path: string) =>
  path.startsWith('/api/') || (path === '/openapi.json' && !existsSync(openApi))

const server = createServer((request, response) => {
  const path = (request.url ?? '/').split(/[?#]/)[0]
  if (isGatewayPath(path)) return proxyRequest(gateway, request, response)
  const found =
    path === '/openapi.json'
      ? ({ kind: 'file', path: openApi, immutable: false } as const)
      : resolve(mounts, decodeURIComponent(path))
  if (found.kind === 'redirect') {
    response.writeHead(301, { Location: found.location })
    return response.end()
  }
  if (found.kind === 'missing') {
    response.writeHead(404, { 'Content-Type': 'text/plain' })
    return response.end('Not found')
  }
  response.writeHead(200, {
    'Content-Type': contentType(found.path),
    'Cache-Control': found.immutable
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
  })
  createReadStream(found.path).pipe(response)
})

server.on('upgrade', (request, socket, head) =>
  proxyUpgrade(gateway, request, socket, head)
)

server.listen(port, () =>
  console.log(`apps on http://localhost:${port}, gateway ${gateway.origin}`)
)
