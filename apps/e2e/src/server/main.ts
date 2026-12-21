import { createReadStream } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

import { contentType } from './contentTypes.ts'
import { type Mount, resolve } from './mounts.ts'
import { proxyRequest, proxyUpgrade } from './proxy.ts'

const port = Number(process.env.PORT ?? 4310)
const gateway = new URL(process.env.GATEWAY ?? 'http://localhost:5310')
const generated = (path: string) =>
  fileURLToPath(new URL(`../../../../generated/${path}`, import.meta.url))

const mounts: Mount[] = [
  { prefix: '/', root: generated('web/train/') },
  { prefix: '/station/', root: generated('web/station/') },
]
const openApi = generated('openapi.json')

const isGatewayPath = (path: string) => path.startsWith('/api/')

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
