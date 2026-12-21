/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Generated from packages/api/src by npm run generate. Do not edit. */
/* Input sha256: 1a4c4b6d5d26ec62d09a549adadfda818e192c10a858ac1c3e8740535ed4a2f3 */

/** Where each operation is sent, by operationId. */
export const operations = {
  getStatus: {
    method: 'GET',
    path: '/api/status',
  },
  getPower: {
    method: 'GET',
    path: '/api/power',
  },
  setPower: {
    method: 'PUT',
    path: '/api/power',
  },
  listSlots: {
    method: 'GET',
    path: '/api/slots',
  },
  scanSlots: {
    method: 'POST',
    path: '/api/slots/scan',
  },
  getSlot: {
    method: 'GET',
    path: '/api/slots/{slot}',
  },
  listSwitches: {
    method: 'GET',
    path: '/api/switches',
  },
  getSwitch: {
    method: 'GET',
    path: '/api/switches/{address}',
  },
  setSwitch: {
    method: 'PUT',
    path: '/api/switches/{address}',
  },
  listSensors: {
    method: 'GET',
    path: '/api/sensors',
  },
  listThrottles: {
    method: 'GET',
    path: '/api/throttles',
  },
  acquireThrottle: {
    method: 'POST',
    path: '/api/throttles',
  },
  getThrottle: {
    method: 'GET',
    path: '/api/throttles/{address}',
  },
  driveThrottle: {
    method: 'PATCH',
    path: '/api/throttles/{address}',
  },
  releaseThrottle: {
    method: 'DELETE',
    path: '/api/throttles/{address}',
  },
  getTrain: {
    method: 'GET',
    path: '/api/train',
  },
  driveTrain: {
    method: 'PATCH',
    path: '/api/train',
  },
  startTrain: {
    method: 'POST',
    path: '/api/train/start',
  },
  finishTrain: {
    method: 'POST',
    path: '/api/train/finish',
  },
  stopTrain: {
    method: 'POST',
    path: '/api/train/stop',
  },
  getTrainSettings: {
    method: 'GET',
    path: '/api/train/settings',
  },
  setTrainSettings: {
    method: 'PUT',
    path: '/api/train/settings',
  },
  getNetwork: {
    method: 'GET',
    path: '/api/system/network',
  },
  setNetwork: {
    method: 'PUT',
    path: '/api/system/network',
  },
  restart: {
    method: 'POST',
    path: '/api/system/restart',
  },
  getLog: {
    method: 'GET',
    path: '/api/system/log',
  },
  getCrashDump: {
    method: 'GET',
    path: '/api/system/crash-dump',
  },
  deleteCrashDump: {
    method: 'DELETE',
    path: '/api/system/crash-dump',
  },
} as const
