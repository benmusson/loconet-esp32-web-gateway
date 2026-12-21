/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_ROUTE_H
#define TRAIN_ROUTE_H

#include "train.h"

/** @brief The zone after @p zone running in @p direction, or TRAIN_NO_ZONE when @p zone is unknown. */
uint8_t train_zone_ahead(const TrainConfig *config, uint8_t zone, LocoNetDirection direction);

/** @brief How many zones the train enters running from @p from to @p to: a full lap when they are the same zone. */
uint8_t train_zone_distance(const TrainConfig *config, uint8_t from, uint8_t to, LocoNetDirection direction);

/** @brief The first station after @p zone in @p direction, @p zone itself after a full lap, or TRAIN_NO_ZONE. */
uint8_t train_station_ahead(const TrainConfig *config, uint8_t zone, LocoNetDirection direction);

bool train_has_station(const TrainConfig *config);

const TrainZone *train_zone_config(const TrainConfig *config, uint8_t zone);

/** @brief @p speed held to the configured speed limit. */
uint8_t train_limited_speed(const TrainConfig *config, uint8_t speed);

/** @brief The speed of a timetable pace, within the speed limit. */
uint8_t train_pace_speed(const TrainConfig *config, TrainPace pace);

/** @brief @p ms at @p speed scaled to how long it takes at @p target_speed. Unscaled when either speed is 0. */
int64_t train_scale_ms(int64_t ms, uint8_t speed, uint8_t target_speed);

#endif
