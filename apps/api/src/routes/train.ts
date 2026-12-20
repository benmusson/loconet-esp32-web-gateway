import type { ApiRoute } from '@esp32-web/api-tools'

import { TrainConfig, TrainDrive, TrainSettings, TrainStatus } from '../schemas'
import { badRequest, json, unavailable } from './responses'

export const trainRoutes: ApiRoute[] = [
  {
    method: 'get',
    path: '/api/train',
    operationId: 'getTrain',
    tag: 'train',
    summary: 'The train: where it is and what it is doing',
    responses: { 200: json('Train', TrainStatus) },
  },
  {
    method: 'patch',
    path: '/api/train',
    operationId: 'driveTrain',
    tag: 'train',
    summary: 'Drive the train by hand',
    description:
      'A speed switches to manual mode and ends attract mode; functions alone leave the mode as it is, so a visitor can ring the bell during the show. Stall detection stays on while the train moves.',
    body: TrainDrive,
    responses: {
      202: json('Queued', TrainStatus),
      400: badRequest,
      503: unavailable,
    },
  },
  {
    method: 'post',
    path: '/api/train/start',
    operationId: 'startTrain',
    tag: 'train',
    summary: 'Start attract mode',
    description:
      'Acquires the loco, turns its lights on and runs it from station to station. If the gateway doesn’t know where the train is, it runs at cruise speed until a zone reports it. Also restarts a stalled train.',
    responses: { 202: json('Starting', TrainStatus), 503: unavailable },
  },
  {
    method: 'post',
    path: '/api/train/finish',
    operationId: 'finishTrain',
    tag: 'train',
    summary: 'Finish the show at the next station',
    description:
      'In attract mode the train runs on to the next station, parks there and attract mode ends. If it is already waiting at a station, is not in attract mode, or no zone is a station, it stops at once.',
    responses: { 202: json('Finishing', TrainStatus) },
  },
  {
    method: 'post',
    path: '/api/train/stop',
    operationId: 'stopTrain',
    tag: 'train',
    summary: 'Stop the train now',
    responses: { 202: json('Stopping', TrainStatus) },
  },
  {
    method: 'get',
    path: '/api/train/settings',
    operationId: 'getTrainSettings',
    tag: 'train',
    summary: 'The train, its zones and the show schedule',
    responses: { 200: json('Settings', TrainSettings) },
  },
  {
    method: 'put',
    path: '/api/train/settings',
    operationId: 'setTrainSettings',
    tag: 'train',
    summary: 'Save the train, its zones and the show schedule',
    description:
      'Takes effect at once and is kept across restarts. A running train is stopped first.',
    body: TrainConfig,
    responses: { 200: json('Saved', TrainSettings), 400: badRequest },
  },
]
