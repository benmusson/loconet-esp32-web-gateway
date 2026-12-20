import {
  request as httpRequest,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http'
import type { Duplex } from 'node:stream'

/**
 * Pass a request through to the gateway and stream its answer back.
 * @param target The gateway's base URL.
 * @param incoming The browser's request.
 * @param response Where to send the gateway's answer.
 */
export function proxyRequest(
  target: URL,
  incoming: IncomingMessage,
  response: ServerResponse
): void {
  const outgoing = httpRequest(
    {
      host: target.hostname,
      port: target.port,
      method: incoming.method,
      path: incoming.url,
      headers: { ...incoming.headers, host: target.host },
    },
    (answer) => {
      response.writeHead(answer.statusCode ?? 502, answer.headers)
      answer.pipe(response)
    }
  )
  outgoing.on('error', () => {
    response.writeHead(502)
    response.end()
  })
  incoming.pipe(outgoing)
}

const statusLine = (answer: IncomingMessage) =>
  `HTTP/1.1 ${answer.statusCode} ${answer.statusMessage}`

const headerLines = (answer: IncomingMessage) => {
  const lines: string[] = []
  for (let i = 0; i < answer.rawHeaders.length; i += 2) {
    lines.push(`${answer.rawHeaders[i]}: ${answer.rawHeaders[i + 1]}`)
  }
  return lines
}

/**
 * Pass a WebSocket upgrade through to the gateway and join the two sockets.
 * @param target The gateway's base URL.
 * @param incoming The browser's upgrade request.
 * @param socket The browser's socket.
 * @param head Bytes already read past the request.
 */
export function proxyUpgrade(
  target: URL,
  incoming: IncomingMessage,
  socket: Duplex,
  head: Buffer
): void {
  const outgoing = httpRequest({
    host: target.hostname,
    port: target.port,
    method: incoming.method,
    path: incoming.url,
    headers: { ...incoming.headers, host: target.host },
  })
  outgoing.on('upgrade', (answer, upstream, upstreamHead) => {
    socket.write(
      [statusLine(answer), ...headerLines(answer), '', ''].join('\r\n')
    )
    if (upstreamHead.length) socket.write(upstreamHead)
    if (head.length) upstream.write(head)
    upstream.pipe(socket).pipe(upstream)
    const close = () => {
      upstream.destroy()
      socket.destroy()
    }
    upstream.on('error', close)
    socket.on('error', close)
  })
  outgoing.on('error', () => socket.destroy())
  outgoing.end()
}
