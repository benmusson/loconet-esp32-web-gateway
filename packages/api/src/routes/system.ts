/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defineRoutes } from '@loconet-web-gateway/api-tools'
import { Type } from '@sinclair/typebox'

import {
  ClockSet,
  GatewayClock,
  NetworkSettings,
  NetworkUpdate,
  Performance,
  TimeSettings,
} from '../schemas'
import { badRequest, json, notFound } from './responses'

export const systemRoutes = defineRoutes('system', [
  {
    method: 'get',
    path: '/api/system/network',
    operationId: 'getNetwork',
    summary: 'Saved network settings',
    responses: { 200: json('Settings', NetworkSettings) },
  },
  {
    method: 'put',
    path: '/api/system/network',
    operationId: 'setNetwork',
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
    method: 'get',
    path: '/api/system/time',
    operationId: 'getTime',
    summary: 'The clock and how it is set',
    responses: { 200: json('Clock', GatewayClock) },
  },
  {
    method: 'post',
    path: '/api/system/time',
    operationId: 'setTime',
    summary: 'Set the clock by hand',
    description:
      'For a gateway without internet, such as one on its own access point. A network time server, when on and reachable, sets it again later.',
    body: ClockSet,
    responses: { 200: json('Set', GatewayClock), 400: badRequest },
  },
  {
    method: 'put',
    path: '/api/system/time/settings',
    operationId: 'setTimeSettings',
    summary: 'Change how the clock is set',
    description:
      'Takes effect at once and is kept across restarts: network time starts, stops or switches server.',
    body: TimeSettings,
    responses: { 200: json('Saved', GatewayClock), 400: badRequest },
  },
  {
    method: 'post',
    path: '/api/system/firmware',
    operationId: 'installFirmware',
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
    summary: 'Restart the gateway',
    responses: { 202: { description: 'Restarting in 1 s' } },
  },
  {
    method: 'get',
    path: '/api/system/performance',
    operationId: 'getPerformance',
    summary: 'Where memory and time go',
    description:
      'The heap by region and by holder, the tasks with their stacks and run times, timed work and flash use. Read it only while it is shown.',
    responses: { 200: json('Performance', Performance) },
  },
  {
    method: 'get',
    path: '/api/system/log',
    operationId: 'getLog',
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
    summary: 'Delete the crash dump',
    responses: { 204: { description: 'Deleted' } },
  },
])
