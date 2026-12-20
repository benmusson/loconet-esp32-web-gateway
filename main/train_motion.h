/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_MOTION_H
#define TRAIN_MOTION_H

#include "train.h"

/** @brief Stop at once in @p state. */
void train_halt(Train *train, TrainState state);

/** @brief Change speed within the limit. A change mid-zone means the crossing can't be timed. */
void train_set_speed(Train *train, uint8_t speed);

/** @brief Run on at @p speed, with a stall deadline for the current zone. */
void train_run(Train *train, uint8_t speed, int64_t now_ms);

/** @brief Run at @p speed until a zone reports the train, with a deadline for a whole lap. */
void train_locate(Train *train, uint8_t speed, int64_t now_ms);

/** @brief Slow to the destination's approach speed in the zone before it, with a stall deadline for that speed. */
void train_slow_for_destination(Train *train, int64_t now_ms);

/** @brief Plan the timetable from where the train is and set off. */
void train_begin_timetable(Train *train, int64_t now_ms);

/** @brief Act on entering a new zone while moving. */
void train_enter_zone(Train *train, int64_t now_ms);

/** @brief Leave the station on plan[0], in its direction and at its pace. */
void train_depart(Train *train, int64_t now_ms);

/** @brief The train has stopped at its destination: board, or park when finishing. */
void train_reach_stop(Train *train, int64_t now_ms);

/** @brief Stop, end the timetable and turn the lights off if finishing asked for it. */
void train_park(Train *train);

void train_stall(Train *train);

/** @brief Switch to manual mode, dropping the plan. */
void train_end_timetable(Train *train);

uint32_t train_lights_mask(const Train *train);

#endif
