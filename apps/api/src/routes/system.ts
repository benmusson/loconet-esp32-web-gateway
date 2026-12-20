import { defineRoutes } from '@esp32-web/api-tools'
import { Type } from '@sinclair/typebox'

import { NetworkSettings, NetworkUpdate } from '../schemas'
import { badRequest, json, notFound } from './responses'

export const systemRoutes = defineRoutes([
  {
    method: 'get',
    path: '/api/system/network',
    operationId: 'getNetwork',
    tag: 'system',
    summary: 'Saved network settings',
    responses: { 200: json('Settings', NetworkSettings) },
  },
  {
    method: 'put',
    path: '/api/system/network',
    operationId: 'setNetwork',
    tag: 'system',
    summary: 'Change network settings and restart',
    description:
      "If the gateway can't join the new network within 5 attempts, it restores the previous one and restarts again, so a typo can't lock it out.",
    body: NetworkUpdate,
    responses: {
      202: { description: 'Saved; restarting in 1 s' },
      400: badRequest,
    },
  },
  {
    method: 'post',
    path: '/api/system/firmware',
    operationId: 'installFirmware',
    tag: 'system',
    summary: 'Install new firmware',
    description:
      'Upload the app image (`.bin`) as the request body. The gateway restarts into it; the new image must keep a working network for 15 s, or the gateway rolls back to the previous one.',
    body: Type.String({ format: 'binary' }),
    bodyContentType: 'application/octet-stream',
    responses: {
      202: json(
        'Installed; restarting in 1 s',
        Type.Object({ bytes: Type.Integer(), partition: Type.String() })
      ),
      400: badRequest,
    },
  },
  {
    method: 'post',
    path: '/api/system/restart',
    operationId: 'restart',
    tag: 'system',
    summary: 'Restart the gateway',
    responses: { 202: { description: 'Restarting in 1 s' } },
  },
  {
    method: 'get',
    path: '/api/system/log',
    operationId: 'getLog',
    tag: 'system',
    summary: 'Recent log output',
    responses: {
      200: {
        description: 'The last 16 KB of log lines',
        schema: Type.String(),
        contentType: 'text/plain',
      },
    },
  },
  {
    method: 'get',
    path: '/api/system/crash-dump',
    operationId: 'getCrashDump',
    tag: 'system',
    summary: 'Download the last crash dump',
    description:
      'An ELF core dump; read it with `idf.py coredump-info -c crash-dump.elf`.',
    responses: {
      200: {
        description: 'Core dump',
        schema: Type.String({ format: 'binary' }),
        contentType: 'application/octet-stream',
      },
      404: notFound,
    },
  },
  {
    method: 'delete',
    path: '/api/system/crash-dump',
    operationId: 'deleteCrashDump',
    tag: 'system',
    summary: 'Delete the crash dump',
    responses: { 204: { description: 'Deleted' } },
  },
])
