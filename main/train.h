/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_H
#define TRAIN_H

#include <stdbool.h>
#include <stdint.h>

#include "loconet.h"

#define TRAIN_ZONE_LIMIT 8
#define TRAIN_FUNCTION_LIMIT 8
#define TRAIN_TIMETABLE_LENGTH 4
#define TRAIN_EXTRA_LAPS_LIMIT 3
#define TRAIN_PERCENT_MAX 100
#define TRAIN_NAME_SIZE 24
#define TRAIN_LABEL_SIZE 16
#define TRAIN_TIME_ZONE_SIZE 48
#define TRAIN_NO_FUNCTION 0xFF
#define TRAIN_NO_ZONE 0
#define TRAIN_MINUTE_UNKNOWN (-1)
#define TRAIN_NO_TIME (-1)
#define TRAIN_MINUTES_PER_DAY 1440
#define TRAIN_MS_PER_S 1000

typedef struct TrainZone {
    char name[TRAIN_NAME_SIZE];
    uint16_t sensor;
    bool station;
    uint8_t approach_speed;
    uint16_t stop_delay_s;
    /** @brief Seconds allowed to cross the zone at regular speed. */
    uint16_t timeout_s;
} TrainZone;

typedef struct TrainFunction {
    uint8_t number;
    char label[TRAIN_LABEL_SIZE];
    bool momentary;
} TrainFunction;

/** @brief How the timetable varies its trips. */
typedef struct TrainTimetable {
    uint8_t regular_speed;
    uint8_t leisurely_speed;
    uint8_t express_speed;
    uint16_t dwell_min_s;
    uint16_t dwell_max_s;
    uint8_t reverse_percent;
    uint8_t extra_laps_percent;
    uint8_t extra_laps_max;
    uint8_t pace_percent;
} TrainTimetable;

/** @brief The daily opening hours, as minutes of the local day. Closing may be after midnight. */
typedef struct TrainHours {
    bool enabled;
    uint16_t open_minute;
    uint16_t close_minute;
    char time_zone[TRAIN_TIME_ZONE_SIZE];
} TrainHours;

typedef struct TrainConfig {
    uint16_t address;
    uint8_t speed_limit;
    /** @brief The function turned on when the timetable starts, or TRAIN_NO_FUNCTION. */
    uint8_t lights_function;
    /** @brief Zones in the order the train passes them running forward. */
    uint8_t zone_count;
    TrainZone zones[TRAIN_ZONE_LIMIT];
    uint8_t function_count;
    TrainFunction functions[TRAIN_FUNCTION_LIMIT];
    TrainTimetable timetable;
    TrainHours hours;
    bool guest_mode;
} TrainConfig;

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

typedef enum TrainMessage {
    TRAIN_MESSAGE_NONE = 0,
    TRAIN_MESSAGE_STALLED,
    TRAIN_MESSAGE_NOT_FOUND,
    TRAIN_MESSAGE_ZONE_SKIPPED,
    TRAIN_MESSAGE_NO_CONTROL,
    TRAIN_MESSAGE_TAKEN_OVER,
    TRAIN_MESSAGE_POWER_OFF,
} TrainMessage;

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
    TrainMessage message;
    uint8_t message_zone;
    bool acquire_requested;
    bool was_held;
    bool sent;
    uint8_t sent_speed;
    LocoNetDirection sent_direction;
    uint32_t sent_functions;
    int64_t last_tick_ms;
    bool hours_known;
    bool hours_open;
    /** @brief Heading for the destination to park there and end the timetable. */
    bool finishing;
    bool finish_lights_off;
    int16_t minute;
} Train;

/** @brief The defaults the API schema gives TrainConfig. */
void train_default_config(TrainConfig *out);

/** @brief Whether every value is in range: speeds, zones, unique sensors, functions, timetable and hours. */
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
 * @brief Advance timers and the opening hours, and say what to send.
 * @param minute The local minute of the day, or TRAIN_MINUTE_UNKNOWN before the clock is set.
 */
TrainOutput train_tick(Train *train, int64_t now_ms, int minute, TrainLink link);

/** @brief The zone after @p zone in the train's direction, or TRAIN_NO_ZONE when @p zone is unknown. */
uint8_t train_next_zone(const Train *train, uint8_t zone);

bool train_moving(const Train *train);

/** @brief Whether @p minute falls between opening and closing, which may run past midnight. */
bool train_hours_contain(const TrainHours *hours, int minute);

#endif
