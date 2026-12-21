/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defineRoutes } from '@loconet-web-gateway/api-tools'

import { TrainConfig, TrainDrive, TrainSettings, TrainStatus } from '../schemas'
import { badRequest, json, unavailable } from './responses'

export const trainRoutes = defineRoutes('train', [
  {
    method: 'get',
    path: '/api/train',
    operationId: 'getTrain',
    summary: 'The train: where it is and what it is doing',
    responses: { 200: json('Train', TrainStatus) },
  },
  {
    method: 'patch',
    path: '/api/train',
    operationId: 'driveTrain',
    summary: 'Drive the train by hand',
    description:
      'A speed or direction switches to manual mode and ends the timetable; functions alone leave the mode as it is, so the lights can change while the timetable runs. Stall detection stays on while the train moves.',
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
    summary: 'Start the timetable',
    description:
      'Acquires the loco, turns its lights on and runs trips between stations: a varied direction, pace and number of laps for each trip, and a varied wait at each station. If the gateway doesn’t know where the train is, it runs forward at leisurely speed until a zone reports it. Also restarts a stalled train.',
    responses: { 202: json('Starting', TrainStatus), 503: unavailable },
  },
  {
    method: 'post',
    path: '/api/train/finish',
    operationId: 'finishTrain',
    summary: 'Finish at the next station',
    description:
      'The train skips any laps left, runs on to the next station in its direction, stops there and the timetable ends. If it is already at a station, is not running the timetable, or no zone is a station, it stops at once.',
    responses: { 202: json('Finishing', TrainStatus) },
  },
  {
    method: 'post',
    path: '/api/train/stop',
    operationId: 'stopTrain',
    summary: 'Stop the train now',
    responses: { 202: json('Stopping', TrainStatus) },
  },
  {
    method: 'get',
    path: '/api/train/settings',
    operationId: 'getTrainSettings',
    summary: 'The train, its zones, timetable and schedule',
    responses: { 200: json('Settings', TrainSettings) },
  },
  {
    method: 'put',
    path: '/api/train/settings',
    operationId: 'setTrainSettings',
    summary: 'Save the train, its zones, timetable and schedule',
    description:
      'Takes effect at once and is kept across restarts. A running train is stopped first.',
    body: TrainConfig,
    responses: { 200: json('Saved', TrainSettings), 400: badRequest },
  },
])
