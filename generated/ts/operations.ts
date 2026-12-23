/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Generated from packages/api/src by npm run generate. Do not edit. */
/* Input sha256: 88f92d083d29a51fa113249c34110b4050c2d4370def8f67df7eb8f6d1f246d4 */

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
  getTrainLearn: {
    method: 'GET',
    path: '/api/train/learn',
  },
  learnTrain: {
    method: 'POST',
    path: '/api/train/learn',
  },
  getTrainSettings: {
    method: 'GET',
    path: '/api/train/settings',
  },
  setTrainSettings: {
    method: 'PUT',
    path: '/api/train/settings',
  },
  getLights: {
    method: 'GET',
    path: '/api/lights',
  },
  switchLights: {
    method: 'PUT',
    path: '/api/lights',
  },
  switchBuilding: {
    method: 'PUT',
    path: '/api/lights/buildings/{building}',
  },
  findBuilding: {
    method: 'POST',
    path: '/api/lights/find/{building}',
  },
  startHouseParty: {
    method: 'POST',
    path: '/api/lights/party/{building}',
  },
  listLightsEffects: {
    method: 'GET',
    path: '/api/lights/effects',
  },
  discoverLights: {
    method: 'GET',
    path: '/api/lights/discover',
  },
  getLightsSettings: {
    method: 'GET',
    path: '/api/lights/settings',
  },
  setLightsSettings: {
    method: 'PUT',
    path: '/api/lights/settings',
  },
  getVillage: {
    method: 'GET',
    path: '/api/village',
  },
  setVillage: {
    method: 'PUT',
    path: '/api/village',
  },
  getNetwork: {
    method: 'GET',
    path: '/api/system/network',
  },
  setNetwork: {
    method: 'PUT',
    path: '/api/system/network',
  },
  getTime: {
    method: 'GET',
    path: '/api/system/time',
  },
  setTime: {
    method: 'POST',
    path: '/api/system/time',
  },
  setTimeSettings: {
    method: 'PUT',
    path: '/api/system/time/settings',
  },
  restart: {
    method: 'POST',
    path: '/api/system/restart',
  },
  getPerformance: {
    method: 'GET',
    path: '/api/system/performance',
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
