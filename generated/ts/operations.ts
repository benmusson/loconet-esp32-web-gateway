/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Generated from apps/api/src by npm run generate. Do not edit. */
/* Input sha256: ebba91017b544bed6467108e6901c019cf983c84d5515d797088fa736aa565c6 */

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
