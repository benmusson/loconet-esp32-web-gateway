/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_H
#define TRAIN_H

#include <stdbool.h>
#include <stdint.h>

#include "api_types.h"
#include "loconet.h"

#define TRAIN_TIMETABLE_LENGTH 4
#define TRAIN_PERCENT_MAX 100
#define TRAIN_NO_ZONE 0
#define TRAIN_MINUTE_UNKNOWN (-1)
#define TRAIN_NO_DAY (-1)
#define TRAIN_NO_TIME (-1)
#define TRAIN_MS_PER_S 1000

/** @brief A zone of the loop, in the API's own type: the generated ApiTrainZone. */
typedef ApiTrainZone TrainZone;

/** @brief How the timetable varies its trips. */
typedef ApiTrainTimetable TrainTimetable;

/** @brief The start and stop of each day, Monday to Sunday, as local HH:MM times. A stop may be after midnight. */
typedef ApiTrainSchedule TrainSchedule;

/** @brief The loco that runs as the train and its functions, one of which may be the lights. */
typedef ApiTrainLoco TrainLoco;

/**
 * @brief The train's settings, in the API's own type, so a new setting needs no mapping. Zones are in the order the
 *        train passes them running forward.
 */
typedef ApiTrainConfig TrainConfig;

/** @brief The most zones the schema allows. */
#define TRAIN_ZONE_LIMIT ((uint8_t)(sizeof(((TrainConfig *)0)->zones) / sizeof(TrainZone)))

typedef enum TrainState {
    TRAIN_STOPPED = 0,
    TRAIN_STARTING,
    TRAIN_LOCATING,
    TRAIN_RUNNING,
    /** @brief Slowing in the zone before the destination, or stopping in it. */
    TRAIN_ARRIVING,
    /** @brief Stopped at a station until the next departure. */
    TRAIN_BOARDING,
    TRAIN_STALLED,
} TrainState;

typedef enum TrainMode {
    TRAIN_MODE_MANUAL = 0,
    TRAIN_MODE_TIMETABLE,
} TrainMode;

typedef enum TrainPace {
    TRAIN_PACE_LEISURELY = 0,
    TRAIN_PACE_REGULAR,
    TRAIN_PACE_EXPRESS,
} TrainPace;

typedef enum TrainProblem {
    TRAIN_PROBLEM_NONE = 0,
    TRAIN_PROBLEM_STALLED,
    TRAIN_PROBLEM_NOT_FOUND,
    TRAIN_PROBLEM_ZONE_SKIPPED,
    TRAIN_PROBLEM_NO_CONTROL,
    TRAIN_PROBLEM_TAKEN_OVER,
    TRAIN_PROBLEM_POWER_OFF,
} TrainProblem;

/** @brief One timetable trip between stations. */
typedef struct TrainTrip {
    /** @brief The station it leaves from, or TRAIN_NO_ZONE for a first trip that starts between stations. */
    uint8_t from;
    uint8_t to;
    LocoNetDirection direction;
    TrainPace pace;
    /** @brief Extra laps left: the times the train still passes @c to before it stops there. */
    uint8_t laps;
    /** @brief The wait at @c from before the trip departs. */
    uint16_t dwell_s;
} TrainTrip;

/** @brief What the gateway's throttle for the train is doing. */
typedef struct TrainLink {
    bool held;
    bool acquiring;
    bool failed;
    /** @brief Track power is off, as last seen on the bus. */
    bool power_off;
} TrainLink;

typedef struct TrainDriveRequest {
    bool set_speed;
    uint8_t speed;
    bool set_direction;
    LocoNetDirection direction;
    uint32_t function_mask;
    uint32_t functions;
} TrainDriveRequest;

/** @brief What the gateway should do with the throttle after a call. */
typedef struct TrainOutput {
    bool acquire;
    bool drive;
    uint8_t speed;
    LocoNetDirection direction;
    uint32_t functions;
    bool changed;
} TrainOutput;

/** @brief What the gateway has seen of one zone since it started. Times are TRAIN_NO_TIME until known. */
typedef struct TrainZoneStats {
    int64_t entered_ms;
    /** @brief The last crossing without stopping, scaled to regular speed. */
    int64_t last_ms;
    int64_t average_ms;
} TrainZoneStats;

typedef struct Train {
    TrainConfig config;
    TrainState state;
    TrainMode mode;
    LocoNetDirection direction;
    /** @brief The last zone entered, 1 to zone_count, or TRAIN_NO_ZONE. */
    uint8_t zone;
    uint8_t speed;
    uint32_t functions;
    /** @brief The stall deadline while moving, the stop time in the station, the departure while boarding. */
    int64_t deadline_ms;
    /** @brief plan[0] is the trip under way or the next to depart. */
    TrainTrip plan[TRAIN_TIMETABLE_LENGTH];
    uint8_t plan_count;
    uint32_t trips;
    uint32_t random;
    TrainZoneStats zone_stats[TRAIN_ZONE_LIMIT];
    /** @brief The train has kept one speed without stopping since it entered its zone, so the crossing counts. */
    bool crossing_valid;
    int64_t running_ms;
    TrainProblem problem;
    /** @brief The zone the problem concerns. */
    uint8_t problem_zone;
    bool acquire_requested;
    bool was_held;
    bool sent;
    uint8_t sent_speed;
    LocoNetDirection sent_direction;
    uint32_t sent_functions;
    int64_t last_tick_ms;
    bool schedule_known;
    bool schedule_active;
    /** @brief Heading for the destination to park there and end the timetable. */
    bool finishing;
    bool finish_lights_off;
    /** @brief The local minute of the week from Monday 00:00, or TRAIN_MINUTE_UNKNOWN. */
    int16_t minute;
    /** @brief Learning the track drives the train, so its stall timers wait. */
    bool learning;
} Train;

/** @brief The defaults the API schema gives TrainConfig. */
void train_default_config(TrainConfig *out);

/**
 * @brief The first rule the schema can't state that @p config breaks, in words, or NULL when it keeps them all: every
 *        zone has its own sensor, dwell_min_s is at most dwell_max_s, every function has its own number, and at most
 *        one function is the lights, which is not momentary.
 */
const char *train_config_problem(const TrainConfig *config);

bool train_config_valid(const TrainConfig *config);

/** @param seed Seeds the random choices of the timetable. */
void train_init(Train *train, const TrainConfig *config, uint32_t seed);

/** @brief Apply a new configuration. The train stops; its position is forgotten if the zones changed. */
TrainOutput train_configure(Train *train, const TrainConfig *config);

/** @brief Start the timetable, or restart after a stall. */
TrainOutput train_start(Train *train);

TrainOutput train_stop(Train *train);

/**
 * @brief End the timetable gracefully: run on to the next station and park there. Stops at once when the train
 *        isn't running the timetable, is boarding, or no zone is a station.
 * @param lights_off Turn the lights function off once parked.
 * @param now_ms Starts the stall deadline when the train is already in the zone before its new destination.
 */
TrainOutput train_finish(Train *train, bool lights_off, int64_t now_ms);

/** @brief Drive by hand. A speed or direction ends the timetable; functions alone leave the mode as it is. */
TrainOutput train_drive(Train *train, const TrainDriveRequest *request);

/** @brief A sensor report. Only a sensor turning on that belongs to a zone matters. */
TrainOutput train_sensor(Train *train, uint16_t address, bool on, int64_t now_ms);

/**
 * @brief Advance timers and the schedule, and say what to send.
 * @param minute The local minute of the week from Monday 00:00, or TRAIN_MINUTE_UNKNOWN before the clock is set.
 */
TrainOutput train_tick(Train *train, int64_t now_ms, int minute, TrainLink link);

/** @brief The zone after @p zone in the train's direction, or TRAIN_NO_ZONE when @p zone is unknown. */
uint8_t train_next_zone(const Train *train, uint8_t zone);

bool train_moving(const Train *train);

/**
 * @brief The day, 0 for Monday, whose start to stop window holds @p minute of the week, or TRAIN_NO_DAY. A day that
 *        stops before it starts runs past midnight into the next day, and Sunday's into Monday.
 */
int train_schedule_active_day(const TrainSchedule *schedule, int minute);

/** @brief The minute of the week of the next start after @p minute, or TRAIN_MINUTE_UNKNOWN with no day enabled. */
int train_schedule_next_start(const TrainSchedule *schedule, int minute);

/** @brief The bit of the lights function, or 0 when no function is the lights. */
uint32_t train_lights_mask(const TrainLoco *loco);

/** @brief The number of zones, which the schema bounds by TRAIN_ZONE_LIMIT. */
uint8_t train_zone_count(const TrainConfig *config);

#endif
