import type {
  AcquireRequest,
  DriveRequest,
  NetworkSettings,
  NetworkUpdate,
  Power,
  SwitchDirection,
  Throttle,
  TrainConfig,
  TrainDrive,
  TrainSettings,
  TrainStatus,
} from '@loconet-gateway/api'

import type { OpenApiDocument } from '../types/openApi'
import request from './request'

export type PowerCommand = Exclude<Power['state'], 'unknown'>

/**
 * The gateway's HTTP API. Writes return once queued; their effect arrives as events.
 */
export const gateway = {
  setPower: (state: PowerCommand) =>
    request<Power>('PUT', '/api/power', { state }),
  scanSlots: () => request<unknown>('POST', '/api/slots/scan'),
  setSwitch: (address: number, direction: SwitchDirection) =>
    request<unknown>('PUT', `/api/switches/${address}`, { direction }),
  acquireThrottle: (acquire: AcquireRequest) =>
    request<Throttle>('POST', '/api/throttles', acquire),
  driveThrottle: (address: number, drive: DriveRequest) =>
    request<Throttle>('PATCH', `/api/throttles/${address}`, drive),
  releaseThrottle: (address: number) =>
    request<void>('DELETE', `/api/throttles/${address}`),
  getNetwork: () => request<NetworkSettings>('GET', '/api/system/network'),
  setNetwork: (update: NetworkUpdate) =>
    request<void>('PUT', '/api/system/network', update),
  restart: () => request<void>('POST', '/api/system/restart'),
  getLog: () => request<string>('GET', '/api/system/log'),
  deleteCrashDump: () => request<void>('DELETE', '/api/system/crash-dump'),
  getOpenApi: () => request<OpenApiDocument>('GET', '/openapi.json'),
  driveTrain: (drive: TrainDrive) =>
    request<TrainStatus>('PATCH', '/api/train', drive),
  startTrain: () => request<TrainStatus>('POST', '/api/train/start'),
  stopTrain: () => request<TrainStatus>('POST', '/api/train/stop'),
  finishTrain: () => request<TrainStatus>('POST', '/api/train/finish'),
  getTrainSettings: () => request<TrainSettings>('GET', '/api/train/settings'),
  setTrainSettings: (config: TrainConfig) =>
    request<TrainSettings>('PUT', '/api/train/settings', config),
}

export const crashDumpUrl = '/api/system/crash-dump'
