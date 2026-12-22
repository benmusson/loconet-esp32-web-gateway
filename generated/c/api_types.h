/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Generated from packages/api/src by npm run generate. Do not edit. */
/* Input sha256: b4d6433e2639638af9f2c894894ae2b7e0d675dfbcc36ab147b382c83ab0adba */

#ifndef API_TYPES_H
#define API_TYPES_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "api_codec.h"
#include "cJSON.h"

typedef struct ApiStatusFirmware {
    char version[33];
    char idf[33];
    char built[33];
} ApiStatusFirmware;

/** @brief How ApiStatusFirmware is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_status_firmware_codec;

cJSON *api_status_firmware_to_json(const ApiStatusFirmware *value);

typedef enum ApiStatusSystemOtaState {
    API_STATUS_SYSTEM_OTA_STATE_NEW = 0,
    API_STATUS_SYSTEM_OTA_STATE_PENDING_VERIFY,
    API_STATUS_SYSTEM_OTA_STATE_VALID,
    API_STATUS_SYSTEM_OTA_STATE_INVALID,
    API_STATUS_SYSTEM_OTA_STATE_ABORTED,
    API_STATUS_SYSTEM_OTA_STATE_UNDEFINED,
} ApiStatusSystemOtaState;

#define API_STATUS_SYSTEM_OTA_STATE_COUNT 6

extern const char *const api_status_system_ota_state_names[API_STATUS_SYSTEM_OTA_STATE_COUNT];

/** @brief How the gateway’s clock was set: by a network time server, by hand from a phone or browser, or not yet. */
typedef enum ApiClockSource {
    API_CLOCK_SOURCE_NETWORK = 0,
    API_CLOCK_SOURCE_MANUAL,
    API_CLOCK_SOURCE_UNSET,
} ApiClockSource;

#define API_CLOCK_SOURCE_COUNT 3

extern const char *const api_clock_source_names[API_CLOCK_SOURCE_COUNT];

typedef struct ApiStatusSystem {
    /** @brief Milliseconds since the gateway started. */
    int64_t uptime_ms;
    int64_t free_heap;
    int64_t min_free_heap;
    const char *reset_reason;
    char partition[33];
    ApiStatusSystemOtaState ota_state;
    bool crash_dump;
    bool has_time;
    /** @brief Local date and time as YYYY-MM-DDTHH:MM:SS, in the train’s time zone, once the clock is set. */
    char time[20];
    ApiClockSource clock;
} ApiStatusSystem;

/** @brief How ApiStatusSystem is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_status_system_codec;

cJSON *api_status_system_to_json(const ApiStatusSystem *value);

typedef struct ApiStatusNetworkStation {
    bool configured;
    bool connected;
    char ssid[33];
    char ip[16];
    int64_t rssi;
} ApiStatusNetworkStation;

/** @brief How ApiStatusNetworkStation is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_status_network_station_codec;

cJSON *api_status_network_station_to_json(const ApiStatusNetworkStation *value);

typedef struct ApiStatusNetworkAccessPoint {
    bool active;
    char ssid[33];
    char ip[16];
} ApiStatusNetworkAccessPoint;

/** @brief How ApiStatusNetworkAccessPoint is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_status_network_access_point_codec;

cJSON *api_status_network_access_point_to_json(const ApiStatusNetworkAccessPoint *value);

typedef struct ApiStatusNetwork {
    char hostname[33];
    ApiStatusNetworkStation station;
    ApiStatusNetworkAccessPoint access_point;
} ApiStatusNetwork;

/** @brief How ApiStatusNetwork is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_status_network_codec;

cJSON *api_status_network_to_json(const ApiStatusNetwork *value);

typedef struct ApiStatusLoconet {
    int64_t received;
    int64_t sent;
    int64_t bad_checksums;
    int64_t dropped_packets;
    int64_t busy_messages;
    int64_t collisions;
    int64_t throttle_id;
    bool has_last_packet_ms;
    int64_t last_packet_ms;
} ApiStatusLoconet;

/** @brief How ApiStatusLoconet is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_status_loconet_codec;

cJSON *api_status_loconet_to_json(const ApiStatusLoconet *value);

typedef struct ApiStatus {
    ApiStatusFirmware firmware;
    ApiStatusSystem system;
    ApiStatusNetwork network;
    ApiStatusLoconet loconet;
    /** @brief Connected WebSocket clients. */
    int64_t clients;
} ApiStatus;

/** @brief How ApiStatus is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_status_codec;

cJSON *api_status_to_json(const ApiStatus *value);

typedef enum ApiPowerState {
    API_POWER_STATE_ON = 0,
    API_POWER_STATE_OFF,
    API_POWER_STATE_EMERGENCY_STOP,
    API_POWER_STATE_UNKNOWN,
} ApiPowerState;

#define API_POWER_STATE_COUNT 4

extern const char *const api_power_state_names[API_POWER_STATE_COUNT];

typedef struct ApiPower {
    ApiPowerState state;
    bool has_updated_ms;
    int64_t updated_ms;
} ApiPower;

/** @brief How ApiPower is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_power_codec;

cJSON *api_power_to_json(const ApiPower *value);

typedef enum ApiSetPowerBodyState {
    API_SET_POWER_BODY_STATE_ON = 0,
    API_SET_POWER_BODY_STATE_OFF,
    API_SET_POWER_BODY_STATE_EMERGENCY_STOP,
} ApiSetPowerBodyState;

#define API_SET_POWER_BODY_STATE_COUNT 3

extern const char *const api_set_power_body_state_names[API_SET_POWER_BODY_STATE_COUNT];

typedef struct ApiSetPowerBody {
    ApiSetPowerBodyState state;
} ApiSetPowerBody;

/** @brief How ApiSetPowerBody is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_set_power_body_codec;

bool api_set_power_body_from_json(const cJSON *json, ApiSetPowerBody *out, ApiError *error);

typedef enum ApiSlotStatusActivity {
    API_SLOT_STATUS_ACTIVITY_FREE = 0,
    API_SLOT_STATUS_ACTIVITY_COMMON,
    API_SLOT_STATUS_ACTIVITY_IDLE,
    API_SLOT_STATUS_ACTIVITY_IN_USE,
} ApiSlotStatusActivity;

#define API_SLOT_STATUS_ACTIVITY_COUNT 4

extern const char *const api_slot_status_activity_names[API_SLOT_STATUS_ACTIVITY_COUNT];

typedef enum ApiSlotStatusConsist {
    API_SLOT_STATUS_CONSIST_NONE = 0,
    API_SLOT_STATUS_CONSIST_TOP,
    API_SLOT_STATUS_CONSIST_MID,
    API_SLOT_STATUS_CONSIST_MEMBER,
} ApiSlotStatusConsist;

#define API_SLOT_STATUS_CONSIST_COUNT 4

extern const char *const api_slot_status_consist_names[API_SLOT_STATUS_CONSIST_COUNT];

typedef enum ApiSpeedSteps {
    API_SPEED_STEPS_28 = 0,
    API_SPEED_STEPS_28_TRINARY,
    API_SPEED_STEPS_14,
    API_SPEED_STEPS_128,
} ApiSpeedSteps;

#define API_SPEED_STEPS_COUNT 4

extern const char *const api_speed_steps_names[API_SPEED_STEPS_COUNT];

typedef struct ApiSlotStatus {
    ApiSlotStatusActivity activity;
    ApiSlotStatusConsist consist;
    ApiSpeedSteps speed_steps;
    bool advanced_consisting;
} ApiSlotStatus;

/** @brief How ApiSlotStatus is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_slot_status_codec;

cJSON *api_slot_status_to_json(const ApiSlotStatus *value);

typedef enum ApiDirection {
    API_DIRECTION_FORWARD = 0,
    API_DIRECTION_REVERSE,
} ApiDirection;

#define API_DIRECTION_COUNT 2

extern const char *const api_direction_names[API_DIRECTION_COUNT];

typedef struct ApiSlotTrack {
    bool power;
    bool running;
    bool loconet_1_1;
    bool programming_busy;
} ApiSlotTrack;

/** @brief How ApiSlotTrack is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_slot_track_codec;

cJSON *api_slot_track_to_json(const ApiSlotTrack *value);

typedef struct ApiSlot {
    uint8_t slot;
    ApiSlotStatus status;
    uint16_t address;
    /** @brief The slot's speed byte: 0 stop, 1 emergency stop, 2 to 127 moving. */
    uint8_t speed;
    ApiDirection direction;
    bool has_functions[13];
    /** @brief F0 to F12. F9 to F12 are null until an OPC_LOCO_F912 for this slot is seen. */
    bool functions[13];
    ApiSlotTrack track;
    uint16_t throttle_id;
    /** @brief Milliseconds since the gateway started. */
    int64_t updated_ms;
} ApiSlot;

/** @brief How ApiSlot is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_slot_codec;

cJSON *api_slot_to_json(const ApiSlot *value);

/** @brief ApiSlot items, encoded one at a time: @c next fills in each and returns false after the last. */
typedef struct ApiSlotList {
    void *context;
    bool (*next)(void *context, ApiSlot *out);
} ApiSlotList;

cJSON *api_slot_list_to_json(const ApiSlotList *value);

typedef struct ApiScanSlotsResponse {
    int64_t slots;
} ApiScanSlotsResponse;

/** @brief How ApiScanSlotsResponse is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_scan_slots_response_codec;

cJSON *api_scan_slots_response_to_json(const ApiScanSlotsResponse *value);

typedef enum ApiSwitchDirection {
    API_SWITCH_DIRECTION_CLOSED = 0,
    API_SWITCH_DIRECTION_THROWN,
} ApiSwitchDirection;

#define API_SWITCH_DIRECTION_COUNT 2

extern const char *const api_switch_direction_names[API_SWITCH_DIRECTION_COUNT];

typedef struct ApiSwitch {
    uint16_t address;
    ApiSwitchDirection direction;
    /** @brief Milliseconds since the gateway started. */
    int64_t updated_ms;
} ApiSwitch;

/** @brief How ApiSwitch is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_switch_codec;

cJSON *api_switch_to_json(const ApiSwitch *value);

/** @brief ApiSwitch items, encoded one at a time: @c next fills in each and returns false after the last. */
typedef struct ApiSwitchList {
    void *context;
    bool (*next)(void *context, ApiSwitch *out);
} ApiSwitchList;

cJSON *api_switch_list_to_json(const ApiSwitchList *value);

typedef struct ApiSetSwitchBody {
    ApiSwitchDirection direction;
} ApiSetSwitchBody;

/** @brief How ApiSetSwitchBody is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_set_switch_body_codec;

bool api_set_switch_body_from_json(const cJSON *json, ApiSetSwitchBody *out, ApiError *error);

typedef struct ApiSetSwitchResponse {
    uint16_t address;
    ApiSwitchDirection direction;
} ApiSetSwitchResponse;

/** @brief How ApiSetSwitchResponse is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_set_switch_response_codec;

cJSON *api_set_switch_response_to_json(const ApiSetSwitchResponse *value);

/** @brief The I bit: which DS54 input reported. */
typedef enum ApiSensorSource {
    API_SENSOR_SOURCE_AUX = 0,
    API_SENSOR_SOURCE_SWITCH,
} ApiSensorSource;

#define API_SENSOR_SOURCE_COUNT 2

extern const char *const api_sensor_source_names[API_SENSOR_SOURCE_COUNT];

typedef enum ApiSensorState {
    API_SENSOR_STATE_ON = 0,
    API_SENSOR_STATE_OFF,
} ApiSensorState;

#define API_SENSOR_STATE_COUNT 2

extern const char *const api_sensor_state_names[API_SENSOR_STATE_COUNT];

typedef struct ApiSensor {
    uint16_t address;
    /** @brief The I bit: which DS54 input reported. */
    ApiSensorSource source;
    ApiSensorState state;
    /** @brief Milliseconds since the gateway started. */
    int64_t updated_ms;
} ApiSensor;

/** @brief How ApiSensor is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_sensor_codec;

cJSON *api_sensor_to_json(const ApiSensor *value);

/** @brief ApiSensor items, encoded one at a time: @c next fills in each and returns false after the last. */
typedef struct ApiSensorList {
    void *context;
    bool (*next)(void *context, ApiSensor *out);
} ApiSensorList;

cJSON *api_sensor_list_to_json(const ApiSensorList *value);

typedef enum ApiThrottleState {
    API_THROTTLE_STATE_REQUESTING = 0,
    API_THROTTLE_STATE_CLAIMING,
    API_THROTTLE_STATE_IN_USE,
    API_THROTTLE_STATE_FAILED,
    API_THROTTLE_STATE_LOST,
    API_THROTTLE_STATE_RELEASED,
} ApiThrottleState;

#define API_THROTTLE_STATE_COUNT 6

extern const char *const api_throttle_state_names[API_THROTTLE_STATE_COUNT];

typedef enum ApiThrottleError {
    API_THROTTLE_ERROR_NO_FREE_SLOT = 0,
    API_THROTTLE_ERROR_IN_USE,
    API_THROTTLE_ERROR_REFUSED,
    API_THROTTLE_ERROR_TIMEOUT,
    API_THROTTLE_ERROR_SEND_FAILED,
} ApiThrottleError;

#define API_THROTTLE_ERROR_COUNT 5

extern const char *const api_throttle_error_names[API_THROTTLE_ERROR_COUNT];

typedef struct ApiThrottle {
    /** @brief Loco address. 0 is the analog loco. */
    uint16_t address;
    ApiThrottleState state;
    bool has_error;
    ApiThrottleError error;
    bool has_slot;
    uint8_t slot;
    uint8_t speed;
    bool emergency_stop;
    ApiDirection direction;
    /** @brief F0 to F28. */
    bool functions[29];
    ApiSpeedSteps speed_steps;
} ApiThrottle;

/** @brief How ApiThrottle is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_throttle_codec;

cJSON *api_throttle_to_json(const ApiThrottle *value);

/** @brief ApiThrottle items, encoded one at a time: @c next fills in each and returns false after the last. */
typedef struct ApiThrottleList {
    void *context;
    bool (*next)(void *context, ApiThrottle *out);
} ApiThrottleList;

cJSON *api_throttle_list_to_json(const ApiThrottleList *value);

typedef struct ApiAcquireThrottleBody {
    /** @brief Loco address. 0 is the analog loco. */
    uint16_t address;
    bool has_steal;
    bool steal;
} ApiAcquireThrottleBody;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiAcquireThrottleBody api_acquire_throttle_body_default;

/** @brief How ApiAcquireThrottleBody is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_acquire_throttle_body_codec;

bool api_acquire_throttle_body_from_json(const cJSON *json, ApiAcquireThrottleBody *out, ApiError *error);

typedef struct ApiDriveThrottleBody {
    bool has_speed;
    uint8_t speed;
    bool has_direction;
    ApiDirection direction;
    bool has_emergency_stop;
    bool has_functions;
    /** @brief Function number (0 to 28) to its new state. */
    ApiFlags functions;
} ApiDriveThrottleBody;

/** @brief How ApiDriveThrottleBody is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_drive_throttle_body_codec;

bool api_drive_throttle_body_from_json(const cJSON *json, ApiDriveThrottleBody *out, ApiError *error);

/**
 * @brief arriving: slowing in the zone before a station or stopping in it. boarding: stopped at a station until the
 * next departure.
 */
typedef enum ApiTrainStatusState {
    API_TRAIN_STATUS_STATE_STOPPED = 0,
    API_TRAIN_STATUS_STATE_STARTING,
    API_TRAIN_STATUS_STATE_LOCATING,
    API_TRAIN_STATUS_STATE_RUNNING,
    API_TRAIN_STATUS_STATE_ARRIVING,
    API_TRAIN_STATUS_STATE_BOARDING,
    API_TRAIN_STATUS_STATE_STALLED,
} ApiTrainStatusState;

#define API_TRAIN_STATUS_STATE_COUNT 7

extern const char *const api_train_status_state_names[API_TRAIN_STATUS_STATE_COUNT];

/** @brief The timetable runs trips between stations; manual mode follows PATCH requests. */
typedef enum ApiTrainStatusMode {
    API_TRAIN_STATUS_MODE_TIMETABLE = 0,
    API_TRAIN_STATUS_MODE_MANUAL,
} ApiTrainStatusMode;

#define API_TRAIN_STATUS_MODE_COUNT 2

extern const char *const api_train_status_mode_names[API_TRAIN_STATUS_MODE_COUNT];

typedef enum ApiTrainPace {
    API_TRAIN_PACE_LEISURELY = 0,
    API_TRAIN_PACE_REGULAR,
    API_TRAIN_PACE_EXPRESS,
} ApiTrainPace;

#define API_TRAIN_PACE_COUNT 3

extern const char *const api_train_pace_names[API_TRAIN_PACE_COUNT];

typedef struct ApiTrainTrip {
    bool has_from;
    /** @brief The station the trip leaves from. Null for a first trip that starts between stations. */
    uint8_t from;
    uint8_t to;
    ApiDirection direction;
    ApiTrainPace pace;
    /** @brief Extra laps before arriving. Counts down as the train passes its destination. */
    uint8_t laps;
    bool has_departs_in_ms;
    /** @brief Null once the train has left. */
    int64_t departs_in_ms;
    bool has_arrives_in_ms;
    /** @brief An estimate from the zone times. Null until the gateway has timed the zones on the way. */
    int64_t arrives_in_ms;
} ApiTrainTrip;

/** @brief How ApiTrainTrip is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_trip_codec;

cJSON *api_train_trip_to_json(const ApiTrainTrip *value);

/**
 * @brief Why the train stopped or what went wrong, for apps to word in their own way. power_off: track power went off
 * while the train ran. zone_skipped is informational; the train keeps going.
 */
typedef enum ApiTrainStatusProblem {
    API_TRAIN_STATUS_PROBLEM_STALLED = 0,
    API_TRAIN_STATUS_PROBLEM_NOT_FOUND,
    API_TRAIN_STATUS_PROBLEM_POWER_OFF,
    API_TRAIN_STATUS_PROBLEM_NO_CONTROL,
    API_TRAIN_STATUS_PROBLEM_TAKEN_OVER,
    API_TRAIN_STATUS_PROBLEM_ZONE_SKIPPED,
} ApiTrainStatusProblem;

#define API_TRAIN_STATUS_PROBLEM_COUNT 6

extern const char *const api_train_status_problem_names[API_TRAIN_STATUS_PROBLEM_COUNT];

typedef struct ApiTrainZoneStats {
    bool has_entered_ms;
    /** @brief When the train last entered this zone. */
    int64_t entered_ms;
    bool has_last_ms;
    /** @brief The last time the train crossed this zone without stopping, scaled to regular speed. */
    int64_t last_ms;
    bool has_average_ms;
    /** @brief A running average of crossings, scaled to regular speed. */
    int64_t average_ms;
} ApiTrainZoneStats;

/** @brief How ApiTrainZoneStats is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_zone_stats_codec;

cJSON *api_train_zone_stats_to_json(const ApiTrainZoneStats *value);

typedef enum ApiWeekday {
    API_WEEKDAY_MONDAY = 0,
    API_WEEKDAY_TUESDAY,
    API_WEEKDAY_WEDNESDAY,
    API_WEEKDAY_THURSDAY,
    API_WEEKDAY_FRIDAY,
    API_WEEKDAY_SATURDAY,
    API_WEEKDAY_SUNDAY,
} ApiWeekday;

#define API_WEEKDAY_COUNT 7

extern const char *const api_weekday_names[API_WEEKDAY_COUNT];

typedef struct ApiTrainStart {
    ApiWeekday day;
    /** @brief Local time as HH:MM. */
    char time[6];
} ApiTrainStart;

/** @brief How ApiTrainStart is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_start_codec;

cJSON *api_train_start_to_json(const ApiTrainStart *value);

typedef struct ApiTrainStatusSchedule {
    /** @brief The schedule is on and the gateway knows the time. */
    bool enabled;
    /** @brief The current time is between a day’s start and stop. */
    bool active;
    bool has_starts;
    /**
     * @brief The next start while the schedule is enabled and not active. Null while active, or with no day enabled.
     */
    ApiTrainStart starts;
    bool has_stops;
    /** @brief When the active window stops. Null while not active. */
    char stops[6];
} ApiTrainStatusSchedule;

/** @brief How ApiTrainStatusSchedule is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_status_schedule_codec;

cJSON *api_train_status_schedule_to_json(const ApiTrainStatusSchedule *value);

typedef struct ApiTrainStatus {
    /**
     * @brief arriving: slowing in the zone before a station or stopping in it. boarding: stopped at a station until the
     * next departure.
     */
    ApiTrainStatusState state;
    /** @brief The timetable runs trips between stations; manual mode follows PATCH requests. */
    ApiTrainStatusMode mode;
    /** @brief Heading to the next station to stop there and end the timetable. */
    bool finishing;
    ApiDirection direction;
    bool has_zone;
    /** @brief The last zone the train entered. */
    uint8_t zone;
    bool has_next_zone;
    /** @brief The zone the train reaches next in its direction. */
    uint8_t next_zone;
    uint8_t speed;
    /** @brief F0 to F28. */
    bool functions[29];
    /** @brief The trip under way or next to leave, then the ones after it. Empty outside timetable mode. */
    ApiTrainTrip timetable[4];
    size_t timetable_count;
    /** @brief Timetable trips completed since start-up. */
    int64_t trips;
    bool has_problem;
    /**
     * @brief Why the train stopped or what went wrong, for apps to word in their own way. power_off: track power went
     * off while the train ran. zone_skipped is informational; the train keeps going.
     */
    ApiTrainStatusProblem problem;
    /** @brief One entry per configured zone, in order. Kept by the gateway since it started. */
    ApiTrainZoneStats zones[16];
    size_t zones_count;
    /** @brief Milliseconds since the gateway started. */
    int64_t running_ms;
    bool has_message;
    /** @brief Why the train stopped or what it is doing, in plain words. */
    char message[96];
    ApiTrainStatusSchedule schedule;
    bool has_time;
    /** @brief The gateway’s local time, once its clock is set. */
    char time[6];
    bool has_day;
    /** @brief The gateway’s local day of the week, once its clock is set. */
    ApiWeekday day;
} ApiTrainStatus;

/** @brief How ApiTrainStatus is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_status_codec;

cJSON *api_train_status_to_json(const ApiTrainStatus *value);

typedef struct ApiTrainDrive {
    bool has_speed;
    uint8_t speed;
    bool has_direction;
    ApiDirection direction;
    bool has_functions;
    /** @brief Function number (0 to 28) to its new state. */
    ApiFlags functions;
} ApiTrainDrive;

/** @brief How ApiTrainDrive is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_drive_codec;

cJSON *api_train_drive_to_json(const ApiTrainDrive *value);

bool api_train_drive_from_json(const cJSON *json, ApiTrainDrive *out, ApiError *error);

/**
 * @brief warming: the first lap, until the first section reports again. measuring: the second lap, recorded. done: back
 * at the first section and stopped.
 */
typedef enum ApiTrainLearnState {
    API_TRAIN_LEARN_STATE_IDLE = 0,
    API_TRAIN_LEARN_STATE_WARMING,
    API_TRAIN_LEARN_STATE_MEASURING,
    API_TRAIN_LEARN_STATE_DONE,
    API_TRAIN_LEARN_STATE_FAILED,
} ApiTrainLearnState;

#define API_TRAIN_LEARN_STATE_COUNT 5

extern const char *const api_train_learn_state_names[API_TRAIN_LEARN_STATE_COUNT];

/**
 * @brief Why learning failed. timeout: no section reported in time. stopped: the train was stopped, taken over or lost
 * power. too_many: more sections than the gateway records.
 */
typedef enum ApiTrainLearnProblem {
    API_TRAIN_LEARN_PROBLEM_TIMEOUT = 0,
    API_TRAIN_LEARN_PROBLEM_STOPPED,
    API_TRAIN_LEARN_PROBLEM_TOO_MANY,
} ApiTrainLearnProblem;

#define API_TRAIN_LEARN_PROBLEM_COUNT 3

extern const char *const api_train_learn_problem_names[API_TRAIN_LEARN_PROBLEM_COUNT];

typedef struct ApiTrainLearnSection {
    /** @brief The OPC_INPUT_REP address of the section’s detector. */
    uint16_t address;
    /** @brief When the train entered it, counted from the start of the measured lap. */
    int64_t entered_ms;
    bool has_cleared_ms;
    /**
     * @brief When the section last reported clear, counted from the start of the measured lap. Null while it never has.
     */
    int64_t cleared_ms;
} ApiTrainLearnSection;

/** @brief How ApiTrainLearnSection is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_learn_section_codec;

cJSON *api_train_learn_section_to_json(const ApiTrainLearnSection *value);

/**
 * @brief Learning the track: the gateway runs the train forward at regular speed for two laps, the first to warm up,
 * and records the second.
 */
typedef struct ApiTrainLearn {
    ApiTrainLearnState state;
    bool has_problem;
    /**
     * @brief Why learning failed. timeout: no section reported in time. stopped: the train was stopped, taken over or
     * lost power. too_many: more sections than the gateway records.
     */
    ApiTrainLearnProblem problem;
    /** @brief Sections the train has entered so far in this lap. */
    int64_t seen;
    bool has_lap_ms;
    /** @brief How long the measured lap took, from the first section to the first section again. Null until done. */
    int64_t lap_ms;
    /** @brief The measured lap: each section in the order the train entered it, from the first. */
    ApiTrainLearnSection sections[32];
    size_t sections_count;
} ApiTrainLearn;

/** @brief How ApiTrainLearn is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_learn_codec;

cJSON *api_train_learn_to_json(const ApiTrainLearn *value);

typedef struct ApiTrainFunction {
    uint8_t number;
    char label[16];
    /** @brief On only while the button is held, like a horn. */
    bool momentary;
    /**
     * @brief The lights: turned on when the timetable starts and off when it finishes. One function at most, and not a
     * momentary one.
     */
    bool lights;
} ApiTrainFunction;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiTrainFunction api_train_function_default;

/** @brief How ApiTrainFunction is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_function_codec;

cJSON *api_train_function_to_json(const ApiTrainFunction *value);

bool api_train_function_from_json(const cJSON *json, ApiTrainFunction *out, ApiError *error);

/** @brief The loco that runs as the train, and its function buttons. */
typedef struct ApiTrainLoco {
    /** @brief Loco address. 0 is the analog loco. */
    uint16_t address;
    uint8_t speed_limit;
    /** @brief Each with its own number. */
    ApiTrainFunction functions[8];
    size_t functions_count;
} ApiTrainLoco;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiTrainLoco api_train_loco_default;

/** @brief How ApiTrainLoco is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_loco_codec;

cJSON *api_train_loco_to_json(const ApiTrainLoco *value);

bool api_train_loco_from_json(const cJSON *json, ApiTrainLoco *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_train_loco_from_json_lenient(const cJSON *json, ApiTrainLoco *out, ApiError *error);

typedef struct ApiTrainZone {
    char name[24];
    /** @brief The OPC_INPUT_REP address of the zone’s block detector. */
    uint16_t sensor;
    /**
     * @brief Timetable trips run between stations. The train slows in the zone before a station, whichever way it is
     * heading, and stops in it.
     */
    bool station;
    uint8_t approach_speed;
    /** @brief Seconds at approach speed between entering the station and stopping. */
    uint16_t stop_delay_s;
    /**
     * @brief Seconds the train may take to cross the zone at regular speed before it counts as stalled. Scaled up for
     * slower speeds.
     */
    uint16_t timeout_s;
} ApiTrainZone;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiTrainZone api_train_zone_default;

/** @brief How ApiTrainZone is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_zone_codec;

cJSON *api_train_zone_to_json(const ApiTrainZone *value);

bool api_train_zone_from_json(const cJSON *json, ApiTrainZone *out, ApiError *error);

typedef struct ApiTrainTimetable {
    uint8_t regular_speed;
    uint8_t leisurely_speed;
    uint8_t express_speed;
    /** @brief The shortest wait at a station. */
    uint16_t dwell_min_s;
    /** @brief The longest wait at a station. At least dwell_min_s. */
    uint16_t dwell_max_s;
    /** @brief Chance the train changes direction at a station. */
    uint8_t reverse_percent;
    /** @brief Chance the train runs extra laps, passing its destination, before it arrives. */
    uint8_t extra_laps_percent;
    uint8_t extra_laps_max;
    /** @brief Chance a trip runs at leisurely or express speed instead of regular. */
    uint8_t pace_percent;
} ApiTrainTimetable;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiTrainTimetable api_train_timetable_default;

/** @brief How ApiTrainTimetable is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_timetable_codec;

cJSON *api_train_timetable_to_json(const ApiTrainTimetable *value);

bool api_train_timetable_from_json(const cJSON *json, ApiTrainTimetable *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_train_timetable_from_json_lenient(const cJSON *json, ApiTrainTimetable *out, ApiError *error);

/**
 * @brief One day’s schedule. A stop time at or before the start time is after midnight, in the next day’s early hours.
 */
typedef struct ApiTrainDay {
    bool enabled;
    /** @brief Local time as HH:MM. */
    char start[6];
    /** @brief Local time as HH:MM. */
    char stop[6];
} ApiTrainDay;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiTrainDay api_train_day_default;

/** @brief How ApiTrainDay is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_day_codec;

cJSON *api_train_day_to_json(const ApiTrainDay *value);

bool api_train_day_from_json(const cJSON *json, ApiTrainDay *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_train_day_from_json_lenient(const cJSON *json, ApiTrainDay *out, ApiError *error);

/**
 * @brief On each enabled day, the timetable starts at the start time and finishes at the next station at the stop time.
 */
typedef struct ApiTrainSchedule {
    /** @brief Start and stop the timetable at the times of each enabled day. */
    bool enabled;
    /** @brief Monday to Sunday. */
    ApiTrainDay days[7];
    /** @brief A POSIX TZ string, such as CST6CDT,M3.2.0,M11.1.0. */
    char time_zone[48];
} ApiTrainSchedule;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiTrainSchedule api_train_schedule_default;

/** @brief How ApiTrainSchedule is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_schedule_codec;

cJSON *api_train_schedule_to_json(const ApiTrainSchedule *value);

bool api_train_schedule_from_json(const cJSON *json, ApiTrainSchedule *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_train_schedule_from_json_lenient(const cJSON *json, ApiTrainSchedule *out, ApiError *error);

typedef struct ApiTrainConfig {
    ApiTrainLoco train;
    /** @brief In the order the train passes them running forward. Running in reverse passes them the other way. */
    ApiTrainZone zones[16];
    size_t zones_count;
    ApiTrainTimetable timetable;
    ApiTrainSchedule schedule;
} ApiTrainConfig;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiTrainConfig api_train_config_default;

/** @brief How ApiTrainConfig is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_config_codec;

cJSON *api_train_config_to_json(const ApiTrainConfig *value);

bool api_train_config_from_json(const cJSON *json, ApiTrainConfig *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_train_config_from_json_lenient(const cJSON *json, ApiTrainConfig *out, ApiError *error);

typedef struct ApiTrainSettings {
    /** @brief False until a configuration has been saved: the defaults are in use. */
    bool saved;
    ApiTrainConfig config;
} ApiTrainSettings;

/** @brief How ApiTrainSettings is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_settings_codec;

cJSON *api_train_settings_to_json(const ApiTrainSettings *value);

typedef struct ApiLightsStatusHousesItem {
    /** @brief The id of the building in the village layout. */
    uint16_t building;
    bool on;
} ApiLightsStatusHousesItem;

/** @brief How ApiLightsStatusHousesItem is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_status_houses_item_codec;

cJSON *api_lights_status_houses_item_to_json(const ApiLightsStatusHousesItem *value);

/** @brief What the WLED board reported. */
typedef struct ApiLightsBoard {
    /** @brief WLED’s version. */
    char version[32];
    int64_t led_count;
    int64_t segment_limit;
} ApiLightsBoard;

/** @brief How ApiLightsBoard is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_board_codec;

cJSON *api_lights_board_to_json(const ApiLightsBoard *value);

/**
 * @brief A time when the gateway changes buildings by itself. Each building goes back to its normal look afterwards.
 */
typedef enum ApiLightsMoment {
    API_LIGHTS_MOMENT_DUSK = 0,
    API_LIGHTS_MOMENT_LIGHTS_OUT,
    API_LIGHTS_MOMENT_NIGHT_LIFE,
    API_LIGHTS_MOMENT_HOUSE_PARTY,
} ApiLightsMoment;

#define API_LIGHTS_MOMENT_COUNT 4

extern const char *const api_lights_moment_names[API_LIGHTS_MOMENT_COUNT];

/** @brief Today’s moments. */
typedef struct ApiLightsSky {
    bool has_moment;
    /**
     * @brief The moment changing buildings now. A running Dusk or Lights out comes first, then a party, then night
     * life.
     */
    ApiLightsMoment moment;
    bool has_sunset;
    /** @brief Today’s sunset at the village. Null without a location, a set clock or a sunset that day. */
    char sunset[6];
    bool has_dusk;
    /** @brief When Dusk starts today, weather included. Null while Dusk is disabled or the sunset is unknown. */
    char dusk[6];
    bool has_cloud_cover;
    /** @brief The percent cloud cover at dusk Open-Meteo last gave. Null until read, or with weather off. */
    uint8_t cloud_cover;
} ApiLightsSky;

/** @brief How ApiLightsSky is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_sky_codec;

cJSON *api_lights_sky_to_json(const ApiLightsSky *value);

typedef struct ApiLightsStatus {
    /** @brief The gateway is connected to the WLED board. */
    bool connected;
    /** @brief The village switch. A house is lit while it and the village are both on. */
    bool on;
    /** @brief One entry per building with lights, in segment order: by first LED. */
    ApiLightsStatusHousesItem houses[32];
    size_t houses_count;
    bool has_board;
    /** @brief Null until the gateway has connected to the board. */
    ApiLightsBoard board;
    ApiLightsSky sky;
} ApiLightsStatus;

/** @brief How ApiLightsStatus is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_status_codec;

cJSON *api_lights_status_to_json(const ApiLightsStatus *value);

typedef struct ApiLightsSwitch {
    bool on;
} ApiLightsSwitch;

/** @brief How ApiLightsSwitch is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_switch_codec;

cJSON *api_lights_switch_to_json(const ApiLightsSwitch *value);

bool api_lights_switch_from_json(const cJSON *json, ApiLightsSwitch *out, ApiError *error);

typedef struct ApiLightsEffect {
    /** @brief WLED’s number for it. */
    int64_t id;
    char name[32];
} ApiLightsEffect;

/** @brief How ApiLightsEffect is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_effect_codec;

cJSON *api_lights_effect_to_json(const ApiLightsEffect *value);

/** @brief ApiLightsEffect items, encoded one at a time: @c next fills in each and returns false after the last. */
typedef struct ApiLightsEffectList {
    void *context;
    bool (*next)(void *context, ApiLightsEffect *out);
} ApiLightsEffectList;

cJSON *api_lights_effect_list_to_json(const ApiLightsEffectList *value);

/** @brief A WLED controller found on the network. */
typedef struct ApiLightsController {
    /** @brief The name the controller gives itself on the network. */
    char name[64];
    /** @brief Its mDNS host name, such as wled-village.local. */
    char hostname[64];
    /** @brief Its IPv4 address. */
    char ip[16];
    uint16_t port;
} ApiLightsController;

/** @brief How ApiLightsController is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_controller_codec;

cJSON *api_lights_controller_to_json(const ApiLightsController *value);

/** @brief ApiLightsController items, encoded one at a time: @c next fills in each and returns false after the last. */
typedef struct ApiLightsControllerList {
    void *context;
    bool (*next)(void *context, ApiLightsController *out);
} ApiLightsControllerList;

cJSON *api_lights_controller_list_to_json(const ApiLightsControllerList *value);

/** @brief The WLED board that drives the LEDs. */
typedef struct ApiLightsWled {
    /** @brief Keep a connection to the lights board. */
    bool enabled;
    /**
     * @brief The WLED board’s name or IP address, with a port if it is not 80, such as wled-village.local or
     * 192.168.1.40:8080.
     */
    char address[64];
} ApiLightsWled;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiLightsWled api_lights_wled_default;

/** @brief How ApiLightsWled is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_wled_codec;

cJSON *api_lights_wled_to_json(const ApiLightsWled *value);

bool api_lights_wled_from_json(const cJSON *json, ApiLightsWled *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_lights_wled_from_json_lenient(const cJSON *json, ApiLightsWled *out, ApiError *error);

/** @brief Where the village is, for its sunset and weather. A town is close enough. */
typedef struct ApiLightsLocation {
    /** @brief The town, as the app found it, to show. */
    char name[48];
    /** @brief Hundredths of a degree, north positive. */
    int32_t latitude;
    /** @brief Hundredths of a degree, east positive. */
    int32_t longitude;
} ApiLightsLocation;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiLightsLocation api_lights_location_default;

/** @brief How ApiLightsLocation is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_location_codec;

cJSON *api_lights_location_to_json(const ApiLightsLocation *value);

bool api_lights_location_from_json(const cJSON *json, ApiLightsLocation *out, ApiError *error);

/** @brief Before sunset the buildings light one at a time, in a random order. Needs the village’s location. */
typedef struct ApiLightsDusk {
    bool enabled;
    /** @brief How long before sunset the first building lights. */
    uint8_t before_sunset_min;
    /** @brief Seconds between one building and the next. */
    uint16_t gap_s;
    /**
     * @brief Read the cloud cover from Open-Meteo and start up to 30 minutes earlier under a grey sky. Without internet
     * Dusk keeps to sunset.
     */
    bool weather;
} ApiLightsDusk;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiLightsDusk api_lights_dusk_default;

/** @brief How ApiLightsDusk is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_dusk_codec;

cJSON *api_lights_dusk_to_json(const ApiLightsDusk *value);

bool api_lights_dusk_from_json(const cJSON *json, ApiLightsDusk *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_lights_dusk_from_json_lenient(const cJSON *json, ApiLightsDusk *out, ApiError *error);

/** @brief At a set time the lit buildings go dark one at a time, in a random order. */
typedef struct ApiLightsOut {
    bool enabled;
    /** @brief Local time as HH:MM. */
    char time[6];
    /** @brief Seconds between one building and the next. */
    uint16_t gap_s;
} ApiLightsOut;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiLightsOut api_lights_out_default;

/** @brief How ApiLightsOut is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_out_codec;

cJSON *api_lights_out_to_json(const ApiLightsOut *value);

bool api_lights_out_from_json(const cJSON *json, ApiLightsOut *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_lights_out_from_json_lenient(const cJSON *json, ApiLightsOut *out, ApiError *error);

/**
 * @brief Between Lights out and morning, now and then one dark building lights for a few minutes, as if someone got up.
 */
typedef struct ApiLightsNightLife {
    bool enabled;
    /** @brief Morning: no building lights after it. */
    char until[6];
    /** @brief About how often a building lights. */
    uint8_t every_min;
    /** @brief How long it stays lit. */
    uint8_t stay_min;
} ApiLightsNightLife;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiLightsNightLife api_lights_night_life_default;

/** @brief How ApiLightsNightLife is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_night_life_codec;

cJSON *api_lights_night_life_to_json(const ApiLightsNightLife *value);

bool api_lights_night_life_from_json(const cJSON *json, ApiLightsNightLife *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_lights_night_life_from_json_lenient(const cJSON *json, ApiLightsNightLife *out, ApiError *error);

/** @brief Between Dusk and Lights out, now and then one lit building plays a colourful effect for a few minutes. */
typedef struct ApiLightsHouseParty {
    bool enabled;
    /** @brief About how often a party starts. */
    uint16_t every_min;
    /** @brief How long it lasts. */
    uint8_t party_min;
} ApiLightsHouseParty;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiLightsHouseParty api_lights_house_party_default;

/** @brief How ApiLightsHouseParty is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_house_party_codec;

cJSON *api_lights_house_party_to_json(const ApiLightsHouseParty *value);

bool api_lights_house_party_from_json(const cJSON *json, ApiLightsHouseParty *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_lights_house_party_from_json_lenient(const cJSON *json, ApiLightsHouseParty *out, ApiError *error);

/** @brief Switching the village or a building by hand wins until the next moment changes that building. */
typedef struct ApiLightsMoments {
    ApiLightsDusk dusk;
    ApiLightsOut lights_out;
    ApiLightsNightLife night_life;
    ApiLightsHouseParty house_party;
} ApiLightsMoments;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiLightsMoments api_lights_moments_default;

/** @brief How ApiLightsMoments is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_moments_codec;

cJSON *api_lights_moments_to_json(const ApiLightsMoments *value);

bool api_lights_moments_from_json(const cJSON *json, ApiLightsMoments *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_lights_moments_from_json_lenient(const cJSON *json, ApiLightsMoments *out, ApiError *error);

/**
 * @brief The board, the village’s location and its moments. The buildings of the village layout that have lights are
 * its houses.
 */
typedef struct ApiLightsConfig {
    ApiLightsWled wled;
    bool has_location;
    /** @brief Null until set. Dusk waits for it. */
    ApiLightsLocation location;
    ApiLightsMoments moments;
} ApiLightsConfig;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiLightsConfig api_lights_config_default;

/** @brief How ApiLightsConfig is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_config_codec;

cJSON *api_lights_config_to_json(const ApiLightsConfig *value);

bool api_lights_config_from_json(const cJSON *json, ApiLightsConfig *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_lights_config_from_json_lenient(const cJSON *json, ApiLightsConfig *out, ApiError *error);

typedef struct ApiLightsSettings {
    /** @brief False until a configuration has been saved: the defaults are in use. */
    bool saved;
    ApiLightsConfig config;
} ApiLightsSettings;

/** @brief How ApiLightsSettings is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_settings_codec;

cJSON *api_lights_settings_to_json(const ApiLightsSettings *value);

/** @brief How the app draws a building. */
typedef enum ApiVillageStyle {
    API_VILLAGE_STYLE_SHOP = 0,
    API_VILLAGE_STYLE_TIMBERED,
    API_VILLAGE_STYLE_TERRACE,
    API_VILLAGE_STYLE_COTTAGE,
    API_VILLAGE_STYLE_TOWNHOUSE,
    API_VILLAGE_STYLE_INN,
    API_VILLAGE_STYLE_CHURCH,
    API_VILLAGE_STYLE_BAKERY,
    API_VILLAGE_STYLE_TOYSHOP,
    API_VILLAGE_STYLE_TOWER,
} ApiVillageStyle;

#define API_VILLAGE_STYLE_COUNT 10

extern const char *const api_village_style_names[API_VILLAGE_STYLE_COUNT];

typedef struct ApiLightsLook {
    /** @brief Red, green, blue and, on RGBW LEDs, white. The default is a warm candle colour, about 2200 K. */
    uint8_t color[4];
    size_t color_count;
    uint8_t brightness;
    /**
     * @brief A WLED effect by name, as GET /api/lights/effects lists them. An effect the board doesn’t have shows as
     * Solid.
     */
    char effect[32];
} ApiLightsLook;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiLightsLook api_lights_look_default;

/** @brief How ApiLightsLook is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_look_codec;

cJSON *api_lights_look_to_json(const ApiLightsLook *value);

bool api_lights_look_from_json(const cJSON *json, ApiLightsLook *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_lights_look_from_json_lenient(const cJSON *json, ApiLightsLook *out, ApiError *error);

/**
 * @brief A building’s own times, such as a shop that closes at 21:00. Switching by hand wins until the next of them.
 */
typedef struct ApiVillageSchedule {
    bool has_on;
    /** @brief When the building lights each evening, in place of Dusk. Null follows Dusk. */
    char on[6];
    bool has_off;
    /** @brief When it goes dark, in place of Lights out. Null follows Lights out. */
    char off[6];
} ApiVillageSchedule;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiVillageSchedule api_village_schedule_default;

/** @brief How ApiVillageSchedule is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_village_schedule_codec;

cJSON *api_village_schedule_to_json(const ApiVillageSchedule *value);

bool api_village_schedule_from_json(const cJSON *json, ApiVillageSchedule *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_village_schedule_from_json_lenient(const cJSON *json, ApiVillageSchedule *out, ApiError *error);

/** @brief A building’s own LEDs on the WLED board, which become one segment. No two buildings share an LED. */
typedef struct ApiVillageLights {
    /** @brief The building’s first LED, counted from 0 across every output of the board. */
    uint16_t first_led;
    uint8_t led_count;
    ApiLightsLook look;
    ApiVillageSchedule schedule;
} ApiVillageLights;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiVillageLights api_village_lights_default;

/** @brief How ApiVillageLights is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_village_lights_codec;

cJSON *api_village_lights_to_json(const ApiVillageLights *value);

bool api_village_lights_from_json(const cJSON *json, ApiVillageLights *out, ApiError *error);

typedef struct ApiVillageBuilding {
    /** @brief Stays the same while the building exists, wherever it moves in the list. */
    uint16_t id;
    ApiVillageStyle style;
    /** @brief Where the building stands across the village, in the app’s map units from the left end. */
    uint16_t x;
    /** @brief Where the building’s front stands, in map units from the back, along the window. */
    uint16_t y;
    char name[24];
    /** @brief Drawn flipped left to right. */
    bool mirror;
    bool has_lights;
    /** @brief The building’s LEDs, or null when it has none. */
    ApiVillageLights lights;
} ApiVillageBuilding;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiVillageBuilding api_village_building_default;

/** @brief How ApiVillageBuilding is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_village_building_codec;

cJSON *api_village_building_to_json(const ApiVillageBuilding *value);

bool api_village_building_from_json(const cJSON *json, ApiVillageBuilding *out, ApiError *error);

typedef enum ApiTrackPieceKind {
    API_TRACK_PIECE_KIND_STRAIGHT = 0,
    API_TRACK_PIECE_KIND_CURVE,
    API_TRACK_PIECE_KIND_FLEX,
} ApiTrackPieceKind;

#define API_TRACK_PIECE_KIND_COUNT 3

extern const char *const api_track_piece_kind_names[API_TRACK_PIECE_KIND_COUNT];

/**
 * @brief One piece of track lying where it was put. Each kind reads only its own fields; the others stay 0. Two ends
 * join where they meet facing each other.
 */
typedef struct ApiTrackPiece {
    ApiTrackPieceKind kind;
    /** @brief Where it starts across the map, in map units from the left end. */
    uint16_t x;
    /** @brief Where it starts down the map, in map units from the back. */
    uint16_t y;
    /** @brief The way it runs from its start, in degrees clockwise from the right on the map. */
    uint16_t heading;
    /** @brief straight: how long it is. */
    uint16_t length;
    /** @brief curve: its radius. */
    uint16_t radius;
    /** @brief curve: how far it turns, in degrees; positive turns left as it runs from its start. */
    int32_t turn;
    /** @brief flex: where it ends across the map. */
    uint16_t end_x;
    /** @brief flex: where it ends down the map. */
    uint16_t end_y;
    /** @brief flex: the way it runs where it ends. */
    uint16_t end_heading;
    /** @brief flex: how far its first handle reaches along the way it runs from its start. */
    uint16_t start_handle;
    /** @brief flex: how far its second handle reaches back from where it ends. */
    uint16_t end_handle;
} ApiTrackPiece;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiTrackPiece api_track_piece_default;

/** @brief How ApiTrackPiece is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_track_piece_codec;

cJSON *api_track_piece_to_json(const ApiTrackPiece *value);

bool api_track_piece_from_json(const cJSON *json, ApiTrackPiece *out, ApiError *error);

typedef struct ApiTrackZone {
    /** @brief The zone’s sensor address, which ties it to its zone. */
    uint16_t sensor;
    /** @brief Where the zone begins, in 10000ths of the way round from the loop’s start, running forward. */
    uint16_t start;
} ApiTrackZone;

/** @brief How ApiTrackZone is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_track_zone_codec;

cJSON *api_track_zone_to_json(const ApiTrackZone *value);

bool api_track_zone_from_json(const cJSON *json, ApiTrackZone *out, ApiError *error);

/** @brief The single loop of track the train runs on, as the map draws it. */
typedef struct ApiVillageTrack {
    /**
     * @brief The pieces of track, in no order. The loop is the ring of joined pieces; it starts where the first of them
     * in the list starts and runs the way that one runs. Until the pieces close a ring, the app closes the longest
     * joined run with a flex piece. A track saved without pieces takes the default loop.
     */
    ApiTrackPiece pieces[64];
    size_t pieces_count;
    /**
     * @brief Where each zone lies along the loop, learned from the train. Empty until learned, when the app shares the
     * loop out itself.
     */
    ApiTrackZone zones[16];
    size_t zones_count;
} ApiVillageTrack;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiVillageTrack api_village_track_default;

/** @brief How ApiVillageTrack is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_village_track_codec;

cJSON *api_village_track_to_json(const ApiVillageTrack *value);

bool api_village_track_from_json(const cJSON *json, ApiVillageTrack *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_village_track_from_json_lenient(const cJSON *json, ApiVillageTrack *out, ApiError *error);

/** @brief What a piece of scenery is. */
typedef enum ApiVillageSceneryKind {
    API_VILLAGE_SCENERY_KIND_TREE = 0,
    API_VILLAGE_SCENERY_KIND_LAMP,
    API_VILLAGE_SCENERY_KIND_CARRIAGE,
    API_VILLAGE_SCENERY_KIND_CHRISTMAS_TREE,
    API_VILLAGE_SCENERY_KIND_CAROLERS,
} ApiVillageSceneryKind;

#define API_VILLAGE_SCENERY_KIND_COUNT 5

extern const char *const api_village_scenery_kind_names[API_VILLAGE_SCENERY_KIND_COUNT];

/** @brief A tree, lamp, carriage or other piece of scenery the user placed. It has no lights of its own. */
typedef struct ApiVillageScenery {
    ApiVillageSceneryKind kind;
    /** @brief Where it stands across the village, in map units. */
    uint16_t x;
    /** @brief Where its foot stands, in map units from the back. */
    uint16_t y;
    /** @brief How large it is drawn, in percent of its usual size. */
    uint8_t size;
    /** @brief Which of its colourings it is drawn in. */
    uint8_t tint;
    /** @brief Drawn flipped left to right. */
    bool mirror;
} ApiVillageScenery;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiVillageScenery api_village_scenery_default;

/** @brief How ApiVillageScenery is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_village_scenery_codec;

cJSON *api_village_scenery_to_json(const ApiVillageScenery *value);

bool api_village_scenery_from_json(const cJSON *json, ApiVillageScenery *out, ApiError *error);

typedef struct ApiVillageConfig {
    /**
     * @brief No two with the same id, and at most 32 with lights. The lit buildings become the board’s segments in the
     * order of their first LED.
     */
    ApiVillageBuilding buildings[64];
    size_t buildings_count;
    ApiVillageTrack track;
    /**
     * @brief The trees, lamps, carriages and other scenery, drawn back to front by where they stand. Not buildings:
     * they count toward neither limit.
     */
    ApiVillageScenery scenery[160];
    size_t scenery_count;
    /**
     * @brief False until scenery has been saved with the layout. Until then the app lays out its own round the track.
     */
    bool scenery_saved;
} ApiVillageConfig;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiVillageConfig api_village_config_default;

/** @brief How ApiVillageConfig is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_village_config_codec;

cJSON *api_village_config_to_json(const ApiVillageConfig *value);

bool api_village_config_from_json(const cJSON *json, ApiVillageConfig *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_village_config_from_json_lenient(const cJSON *json, ApiVillageConfig *out, ApiError *error);

typedef struct ApiVillageSettings {
    /** @brief False until a layout has been saved. Until then the app draws its own village on the default track. */
    bool saved;
    ApiVillageConfig config;
} ApiVillageSettings;

/** @brief How ApiVillageSettings is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_village_settings_codec;

cJSON *api_village_settings_to_json(const ApiVillageSettings *value);

typedef struct ApiPacket {
    /** @brief Milliseconds since the gateway started. */
    int64_t ts;
    uint8_t opcode;
    /** @brief loconet_opcode_to_string, such as SW_REQ, or UNKNOWN. */
    const char *name;
    /** @brief Hex bytes separated by spaces, checksum included. */
    char bytes[381];
    /** @brief Decoded fields for messages loconet-c can decode; empty otherwise. */
    ApiJson fields;
} ApiPacket;

/** @brief How ApiPacket is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_packet_codec;

cJSON *api_packet_to_json(const ApiPacket *value);

/** @brief ApiPacket items, encoded one at a time: @c next fills in each and returns false after the last. */
typedef struct ApiPacketList {
    void *context;
    bool (*next)(void *context, ApiPacket *out);
} ApiPacketList;

cJSON *api_packet_list_to_json(const ApiPacketList *value);

typedef struct ApiSnapshot {
    /** @brief Milliseconds since the gateway started. */
    int64_t ts;
    ApiStatus status;
    ApiPower power;
    ApiSlotList slots;
    ApiSwitchList switches;
    ApiSensorList sensors;
    ApiThrottleList throttles;
    ApiTrainStatus train;
    ApiLightsStatus lights;
    /** @brief The most recent packets, oldest first, up to 64. */
    ApiPacketList packets;
} ApiSnapshot;

/** @brief How ApiSnapshot is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_snapshot_codec;

cJSON *api_snapshot_to_json(const ApiSnapshot *value);

typedef struct ApiPacketEvent {
    ApiPacket packet;
} ApiPacketEvent;

/** @brief How ApiPacketEvent is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_packet_event_codec;

cJSON *api_packet_event_to_json(const ApiPacketEvent *value);

typedef enum ApiTransmitEventResult {
    API_TRANSMIT_EVENT_RESULT_OK = 0,
    API_TRANSMIT_EVENT_RESULT_BUS_BUSY,
    API_TRANSMIT_EVENT_RESULT_NO_ECHO,
    API_TRANSMIT_EVENT_RESULT_DISCONNECTED,
    API_TRANSMIT_EVENT_RESULT_CANCELLED,
} ApiTransmitEventResult;

#define API_TRANSMIT_EVENT_RESULT_COUNT 5

extern const char *const api_transmit_event_result_names[API_TRANSMIT_EVENT_RESULT_COUNT];

/** @brief The outcome of a message the gateway sent. */
typedef struct ApiTransmitEvent {
    /** @brief Milliseconds since the gateway started. */
    int64_t ts;
    ApiTransmitEventResult result;
    ApiPacket packet;
} ApiTransmitEvent;

/** @brief How ApiTransmitEvent is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_transmit_event_codec;

cJSON *api_transmit_event_to_json(const ApiTransmitEvent *value);

typedef struct ApiPowerEvent {
    ApiPower power;
} ApiPowerEvent;

/** @brief How ApiPowerEvent is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_power_event_codec;

cJSON *api_power_event_to_json(const ApiPowerEvent *value);

typedef struct ApiSlotEvent {
    ApiSlot slot;
} ApiSlotEvent;

/** @brief How ApiSlotEvent is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_slot_event_codec;

cJSON *api_slot_event_to_json(const ApiSlotEvent *value);

typedef struct ApiSwitchEvent {
    ApiSwitch switch_;
} ApiSwitchEvent;

/** @brief How ApiSwitchEvent is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_switch_event_codec;

cJSON *api_switch_event_to_json(const ApiSwitchEvent *value);

typedef struct ApiSensorEvent {
    ApiSensor sensor;
} ApiSensorEvent;

/** @brief How ApiSensorEvent is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_sensor_event_codec;

cJSON *api_sensor_event_to_json(const ApiSensorEvent *value);

/** @brief A throttle changed. State `released` means it was removed. */
typedef struct ApiThrottleEvent {
    ApiThrottle throttle;
} ApiThrottleEvent;

/** @brief How ApiThrottleEvent is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_throttle_event_codec;

cJSON *api_throttle_event_to_json(const ApiThrottleEvent *value);

typedef struct ApiTrainEvent {
    ApiTrainStatus train;
} ApiTrainEvent;

/** @brief How ApiTrainEvent is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_train_event_codec;

cJSON *api_train_event_to_json(const ApiTrainEvent *value);

typedef struct ApiLightsEvent {
    ApiLightsStatus lights;
} ApiLightsEvent;

/** @brief How ApiLightsEvent is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_lights_event_codec;

cJSON *api_lights_event_to_json(const ApiLightsEvent *value);

/** @brief Sent every 5 s. */
typedef struct ApiStatusEvent {
    ApiStatus status;
} ApiStatusEvent;

/** @brief How ApiStatusEvent is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_status_event_codec;

cJSON *api_status_event_to_json(const ApiStatusEvent *value);

typedef enum ApiMessageType {
    API_MESSAGE_SNAPSHOT = 0,
    API_MESSAGE_PACKET,
    API_MESSAGE_TRANSMIT,
    API_MESSAGE_POWER,
    API_MESSAGE_SLOT,
    API_MESSAGE_SWITCH,
    API_MESSAGE_SENSOR,
    API_MESSAGE_THROTTLE,
    API_MESSAGE_TRAIN,
    API_MESSAGE_LIGHTS,
    API_MESSAGE_STATUS,
} ApiMessageType;

typedef struct ApiMessage {
    ApiMessageType type;
    union {
        ApiSnapshot snapshot;
        ApiPacketEvent packet;
        ApiTransmitEvent transmit;
        ApiPowerEvent power;
        ApiSlotEvent slot;
        ApiSwitchEvent switch_;
        ApiSensorEvent sensor;
        ApiThrottleEvent throttle;
        ApiTrainEvent train;
        ApiLightsEvent lights;
        ApiStatusEvent status;
    } as;
} ApiMessage;

cJSON *api_message_to_json(const ApiMessage *value);

typedef struct ApiNetworkSettings {
    const char *ssid;
    const char *hostname;
} ApiNetworkSettings;

/** @brief How ApiNetworkSettings is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_network_settings_codec;

cJSON *api_network_settings_to_json(const ApiNetworkSettings *value);

typedef struct ApiSetNetworkBody {
    char ssid[33];
    bool has_password;
    /** @brief Leave out to keep the saved password. */
    char password[65];
    bool has_hostname;
    char hostname[33];
} ApiSetNetworkBody;

/** @brief How ApiSetNetworkBody is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_set_network_body_codec;

bool api_set_network_body_from_json(const cJSON *json, ApiSetNetworkBody *out, ApiError *error);

typedef struct ApiTimeSettings {
    /** @brief Set the clock from a network time server. */
    bool network;
    /** @brief The NTP server’s name or address. */
    char server[64];
} ApiTimeSettings;

/** @brief The defaults the schema gives; zero for fields with none. */
extern const ApiTimeSettings api_time_settings_default;

/** @brief How ApiTimeSettings is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_time_settings_codec;

cJSON *api_time_settings_to_json(const ApiTimeSettings *value);

bool api_time_settings_from_json(const cJSON *json, ApiTimeSettings *out, ApiError *error);

/** @brief Like the strict decoder, but a missing field with a default keeps it. For stored data. */
bool api_time_settings_from_json_lenient(const cJSON *json, ApiTimeSettings *out, ApiError *error);

typedef struct ApiGatewayClock {
    bool has_time;
    /** @brief Local date and time as YYYY-MM-DDTHH:MM:SS, in the train’s time zone, once the clock is set. */
    char time[20];
    ApiClockSource source;
    ApiTimeSettings settings;
} ApiGatewayClock;

/** @brief How ApiGatewayClock is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_gateway_clock_codec;

cJSON *api_gateway_clock_to_json(const ApiGatewayClock *value);

typedef struct ApiClockSet {
    /** @brief Milliseconds since 1970-01-01 UTC. 2024 or later. */
    int64_t unix_ms;
} ApiClockSet;

/** @brief How ApiClockSet is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_clock_set_codec;

cJSON *api_clock_set_to_json(const ApiClockSet *value);

bool api_clock_set_from_json(const cJSON *json, ApiClockSet *out, ApiError *error);

typedef struct ApiInstallFirmwareResponse {
    int64_t bytes;
    const char *partition;
} ApiInstallFirmwareResponse;

/** @brief How ApiInstallFirmwareResponse is encoded and decoded, field by field, for streaming. */
extern const ApiCodecType api_install_firmware_response_codec;

cJSON *api_install_firmware_response_to_json(const ApiInstallFirmwareResponse *value);

typedef enum ApiEventType {
    API_EVENT_PACKET = 0,
    API_EVENT_TRANSMIT,
    API_EVENT_POWER,
    API_EVENT_SLOT,
    API_EVENT_SWITCH,
    API_EVENT_SENSOR,
    API_EVENT_THROTTLE,
    API_EVENT_TRAIN,
    API_EVENT_LIGHTS,
    API_EVENT_STATUS,
} ApiEventType;

typedef struct ApiEvent {
    ApiEventType type;
    union {
        ApiPacketEvent packet;
        ApiTransmitEvent transmit;
        ApiPowerEvent power;
        ApiSlotEvent slot;
        ApiSwitchEvent switch_;
        ApiSensorEvent sensor;
        ApiThrottleEvent throttle;
        ApiTrainEvent train;
        ApiLightsEvent lights;
        ApiStatusEvent status;
    } as;
} ApiEvent;

cJSON *api_event_to_json(const ApiEvent *value);

#endif
