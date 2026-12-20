/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_H
#define TRAIN_H

#include <stdbool.h>
#include <stdint.h>

#define TRAIN_ZONE_LIMIT 8
#define TRAIN_FUNCTION_LIMIT 8
#define TRAIN_NAME_SIZE 24
#define TRAIN_LABEL_SIZE 16
#define TRAIN_TIME_ZONE_SIZE 48
#define TRAIN_NO_FUNCTION 0xFF
#define TRAIN_NO_ZONE 0
#define TRAIN_MINUTE_UNKNOWN (-1)
#define TRAIN_NO_TIME (-1)
#define TRAIN_MINUTES_PER_DAY 1440

typedef struct TrainZone {
    char name[TRAIN_NAME_SIZE];
    uint16_t sensor;
    bool station;
    uint8_t approach_speed;
    uint16_t stop_delay_s;
    uint16_t dwell_s;
    uint16_t timeout_s;
} TrainZone;

typedef struct TrainFunction {
    uint8_t number;
    char label[TRAIN_LABEL_SIZE];
    bool momentary;
} TrainFunction;

typedef struct TrainSchedule {
    bool enabled;
    uint16_t start_minute;
    uint16_t end_minute;
    char time_zone[TRAIN_TIME_ZONE_SIZE];
} TrainSchedule;

typedef struct TrainConfig {
    uint16_t address;
    uint8_t cruise_speed;
    uint8_t speed_limit;
    /** @brief The function turned on with the show, or TRAIN_NO_FUNCTION. */
    uint8_t lights_function;
    uint8_t zone_count;
    TrainZone zones[TRAIN_ZONE_LIMIT];
    uint8_t function_count;
    TrainFunction functions[TRAIN_FUNCTION_LIMIT];
    TrainSchedule schedule;
    bool guest_mode;
} TrainConfig;

typedef enum TrainState {
    TRAIN_STOPPED = 0,
    TRAIN_STARTING,
    TRAIN_LOCATING,
    TRAIN_RUNNING,
    TRAIN_APPROACHING,
    TRAIN_DWELLING,
    TRAIN_STALLED,
} TrainState;

typedef enum TrainMode {
    TRAIN_MODE_MANUAL = 0,
    TRAIN_MODE_ATTRACT,
} TrainMode;

typedef enum TrainMessage {
    TRAIN_MESSAGE_NONE = 0,
    TRAIN_MESSAGE_STALLED,
    TRAIN_MESSAGE_NOT_FOUND,
    TRAIN_MESSAGE_ZONE_SKIPPED,
    TRAIN_MESSAGE_NO_CONTROL,
    TRAIN_MESSAGE_TAKEN_OVER,
    TRAIN_MESSAGE_POWER_OFF,
} TrainMessage;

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
    uint32_t function_mask;
    uint32_t functions;
} TrainDriveRequest;

/** @brief What the gateway should do with the throttle after a call. */
typedef struct TrainOutput {
    bool acquire;
    bool drive;
    uint8_t speed;
    uint32_t functions;
    bool changed;
} TrainOutput;

/** @brief What the gateway has seen of one zone since it started. Times are TRAIN_NO_TIME until known. */
typedef struct TrainZoneStats {
    int64_t entered_ms;
    int64_t last_trip_ms;
    int64_t average_trip_ms;
} TrainZoneStats;

typedef struct Train {
    TrainConfig config;
    TrainState state;
    TrainMode mode;
    /** @brief The last zone entered, 1 to zone_count, or TRAIN_NO_ZONE. */
    uint8_t zone;
    uint8_t speed;
    uint32_t functions;
    /** @brief The stall deadline while moving, the stop time while approaching, the departure while dwelling. */
    int64_t deadline_ms;
    uint32_t laps;
    /** @brief When the current lap began, or TRAIN_NO_TIME. */
    int64_t lap_started_ms;
    /** @brief The last full lap's duration, or TRAIN_NO_TIME. */
    int64_t last_lap_ms;
    int64_t best_lap_ms;
    int64_t average_lap_ms;
    TrainZoneStats zone_stats[TRAIN_ZONE_LIMIT];
    /** @brief The train has run without stopping since it entered its current zone, so the next trip can be timed. */
    bool trip_valid;
    int64_t running_ms;
    TrainMessage message;
    uint8_t message_zone;
    bool acquire_requested;
    bool was_held;
    bool sent;
    uint8_t sent_speed;
    uint32_t sent_functions;
    int64_t last_tick_ms;
    bool show_known;
    bool show_active;
    /** @brief Heading for the next station to park there and end attract mode. */
    bool finishing;
    bool finish_lights_off;
    int16_t minute;
} Train;

void train_default_config(TrainConfig *out);

/** @brief Whether every value is in range: speeds, zone count, unique sensors, function numbers. */
bool train_config_valid(const TrainConfig *config);

void train_init(Train *train, const TrainConfig *config);

/** @brief Apply a new configuration. The train stops; its position is forgotten if the zones changed. */
TrainOutput train_configure(Train *train, const TrainConfig *config);

/** @brief Start attract mode, or restart after a stall. */
TrainOutput train_start(Train *train);

TrainOutput train_stop(Train *train);

/**
 * @brief End attract mode gracefully: run on to the next station and park there. Stops at once when the train isn't
 *        running attract mode, is already at a station, or no zone is a station.
 * @param lights_off Turn the lights function off once parked.
 */
TrainOutput train_finish(Train *train, bool lights_off);

/** @brief Drive by hand. A speed ends attract mode; functions alone leave the mode as it is. */
TrainOutput train_drive(Train *train, const TrainDriveRequest *request);

/** @brief A sensor report. Only a sensor turning on that belongs to a zone matters. */
TrainOutput train_sensor(Train *train, uint16_t address, bool on, int64_t now_ms);

/**
 * @brief Advance timers and the show schedule, and say what to send.
 * @param minute The local minute of the day, or TRAIN_MINUTE_UNKNOWN before the clock is set.
 */
TrainOutput train_tick(Train *train, int64_t now_ms, int minute, TrainLink link);

/** @brief The zone after @p zone, or TRAIN_NO_ZONE when @p zone is unknown. */
uint8_t train_next_zone(const Train *train, uint8_t zone);

bool train_moving(const Train *train);

/** @brief Milliseconds until the train leaves the station it waits at, or -1 when it isn't waiting. */
int64_t train_departs_in_ms(const Train *train, int64_t now_ms);

/** @brief Whether @p minute falls in the schedule's window, which may run past midnight. */
bool train_schedule_contains(const TrainSchedule *schedule, int minute);

#endif
