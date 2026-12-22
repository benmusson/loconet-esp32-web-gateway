/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_TRAIN_HARNESS_H
#define GATEWAY_TRAIN_HARNESS_H

#include "train.h"

#define SECOND_MS 1000
#define LIGHTS LOCONET_FUNCTION(0)
#define STATION_ONE 2
#define STATION_TWO 4
#define DWELL_S 20

extern const TrainLink held;
extern const TrainLink released;

extern Train train;
extern int64_t now;

#define LOOP_ZONES 8

/** @brief Eight zones round the loop with sensors 1 to 8 and stations at STATION_ONE and STATION_TWO. */
void loop_zones(TrainConfig *config);

/** @brief loop_zones() with every random choice fixed: forward, regular pace, no extra laps, DWELL_S waits. */
TrainConfig calm_config(void);

void reset_with(const TrainConfig *config);

/** @brief A stopped train on calm_config() at an unknown position. */
void reset(void);

TrainOutput tick(TrainLink link);

void enter(uint8_t zone);

/** @brief Start the timetable and tick until the train sets off. */
void set_off(void);

void started_in_zone(uint8_t zone);

/** @brief Move the clock to the train's deadline and tick. */
void wait_for_deadline(void);

/** @brief Drive by hand at @p speed and tick until the train is under way. */
void drive_at(uint8_t speed);

uint8_t regular_speed(void);

uint8_t approach_speed(uint8_t zone);

#endif
