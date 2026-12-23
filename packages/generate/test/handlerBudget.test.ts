/* SPDX-License-Identifier: GPL-3.0-or-later */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import listFiles from '../src/listFiles'
import { repositoryRoot } from '../src/repository'

const read = (path: string) => readFileSync(join(repositoryRoot, path), 'utf8')

const REGISTRATION =
  /\b(web_server_register|httpd_register_uri_handler)\(([^;]*)\);/g

function registrations(folder: string) {
  return listFiles(join(repositoryRoot, folder))
    .filter((path) => path.endsWith('.c'))
    .flatMap((path) =>
      [...read(`${folder}/${path}`).matchAll(REGISTRATION)].map(
        ([, call, args]) => ({ file: `${folder}/${path}`, call, args })
      )
    )
}

const routeCount = () =>
  Number(
    /#define API_ROUTE_COUNT (\d+)/.exec(read('generated/c/api_routes.h'))?.[1]
  )

const ownHandlers = () =>
  Number(
    /#define WEB_SERVER_OWN_HANDLERS (\d+)/.exec(
      read('firmware/components/web_server/include/web_server.h')
    )?.[1]
  )

describe('the web server’s URI handlers', () => {
  it('counts every route of the generated table', () => {
    const table = read('generated/c/api_routes.c')
    const entries = table.match(/^ {4}\{\.uri = /gm) ?? []
    expect(routeCount()).toBe(entries.length)
  })

  it('makes room for the routes main registers and the server’s own handlers', () => {
    const main = read('firmware/main/main.c')
    expect(main).toContain('web_server_start(&server, API_ROUTE_COUNT)')
    expect(registrations('firmware/main').map(({ args }) => args)).toEqual([
      'server, api_routes, api_routes_count',
    ])
  })

  it('registers exactly its own handlers in the web server, one for every mount', () => {
    const own = registrations('firmware/components/web_server').filter(
      ({ call, args }) =>
        call === 'web_server_register' && args.trim().endsWith(', 1')
    )
    expect(own).toHaveLength(ownHandlers())
    expect(
      registrations('firmware/components').filter(
        ({ file }) => !file.includes('/web_server/')
      )
    ).toEqual([])
  })
})
