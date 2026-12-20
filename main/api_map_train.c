/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>

#include "api_map_layout.h"
#include "api_map_throttle.h"
#include "api_map_train.h"
#include "train_clock.h"
#include "train_estimate.h"

static const ApiTrainStatusState api_map_train_states[] = {
    [TRAIN_STOPPED] = API_TRAIN_STATUS_STATE_STOPPED,
    [TRAIN_STARTING] = API_TRAIN_STATUS_STATE_STARTING,
    [TRAIN_LOCATING] = API_TRAIN_STATUS_STATE_LOCATING,
    [TRAIN_RUNNING] = API_TRAIN_STATUS_STATE_RUNNING,
    [TRAIN_ARRIVING] = API_TRAIN_STATUS_STATE_ARRIVING,
    [TRAIN_BOARDING] = API_TRAIN_STATUS_STATE_BOARDING,
    [TRAIN_STALLED] = API_TRAIN_STATUS_STATE_STALLED,
};

static const ApiTrainPace api_map_train_paces[] = {
    [TRAIN_PACE_LEISURELY] = API_TRAIN_PACE_LEISURELY,
    [TRAIN_PACE_REGULAR] = API_TRAIN_PACE_REGULAR,
    [TRAIN_PACE_EXPRESS] = API_TRAIN_PACE_EXPRESS,
};

static const ApiTrainStatusProblem api_map_train_problems[] = {
    [TRAIN_MESSAGE_STALLED] = API_TRAIN_STATUS_PROBLEM_STALLED,
    [TRAIN_MESSAGE_NOT_FOUND] = API_TRAIN_STATUS_PROBLEM_NOT_FOUND,
    [TRAIN_MESSAGE_ZONE_SKIPPED] = API_TRAIN_STATUS_PROBLEM_ZONE_SKIPPED,
    [TRAIN_MESSAGE_NO_CONTROL] = API_TRAIN_STATUS_PROBLEM_NO_CONTROL,
    [TRAIN_MESSAGE_TAKEN_OVER] = API_TRAIN_STATUS_PROBLEM_TAKEN_OVER,
    [TRAIN_MESSAGE_POWER_OFF] = API_TRAIN_STATUS_PROBLEM_POWER_OFF,
};

static const char *api_map_zone_name(const Train *const train, const uint8_t zone) {
    return zone == TRAIN_NO_ZONE ? "the next zone" : train->config.zones[zone - 1].name;
}

static bool api_map_train_message(const Train *const train, char *const out, const size_t size) {
    const char *const zone = api_map_zone_name(train, train->message_zone);
    switch (train->message) {
    case TRAIN_MESSAGE_STALLED:
        snprintf(out, size, "Stopped: the train didn't reach %s in time", zone);
        return true;
    case TRAIN_MESSAGE_NOT_FOUND:
        snprintf(out, size, "Stopped: no zone detected the train");
        return true;
    case TRAIN_MESSAGE_ZONE_SKIPPED:
        snprintf(out, size, "%s didn't detect the train", zone);
        return true;
    case TRAIN_MESSAGE_NO_CONTROL:
        snprintf(out, size, "Couldn't take control of loco %u", train->config.address);
        return true;
    case TRAIN_MESSAGE_POWER_OFF:
        snprintf(out, size, "Stopped: track power went off");
        return true;
    case TRAIN_MESSAGE_TAKEN_OVER:
        snprintf(out, size, "Stopped: another throttle took loco %u", train->config.address);
        return true;
    default:
        return false;
    }
}

static void api_map_zone(const uint8_t zone, bool *const has, uint8_t *const out) {
    *has = zone != TRAIN_NO_ZONE;
    *out = zone;
}

static void api_map_train_time(const int64_t ms, bool *const has, int64_t *const out) {
    *has = ms != TRAIN_NO_TIME;
    *out = *has ? ms : 0;
}

static void api_map_trip(const TrainTrip *const trip, const TrainTripTimes *const times, ApiTrainTrip *const out) {
    *out = (ApiTrainTrip){
        .to = trip->to,
        .direction = api_map_direction(trip->direction),
        .pace = api_map_train_paces[trip->pace],
        .laps = trip->laps,
    };
    api_map_zone(trip->from, &out->has_from, &out->from);
    api_map_train_time(times->departs_in_ms, &out->has_departs_in_ms, &out->departs_in_ms);
    api_map_train_time(times->arrives_in_ms, &out->has_arrives_in_ms, &out->arrives_in_ms);
}

static void api_map_timetable(const Train *const train, const int64_t now_ms, ApiTrainStatus *const out) {
    out->timetable_count = 0;
    if (train->mode != TRAIN_MODE_TIMETABLE) return;
    TrainTripTimes times[TRAIN_TIMETABLE_LENGTH];
    train_estimate_plan(train, now_ms, times);
    for (uint8_t i = 0; i < train->plan_count; i++) api_map_trip(&train->plan[i], &times[i], &out->timetable[i]);
    out->timetable_count = train->plan_count;
}

static void api_map_zone_stats(const Train *const train, ApiTrainStatus *const out) {
    for (uint8_t i = 0; i < train_zone_count(&train->config); i++) {
        const TrainZoneStats *const stats = &train->zone_stats[i];
        ApiTrainZoneStats *const zone = &out->zones[i];
        api_map_train_time(stats->entered_ms, &zone->has_entered_ms, &zone->entered_ms);
        api_map_train_time(stats->last_ms, &zone->has_last_ms, &zone->last_ms);
        api_map_train_time(stats->average_ms, &zone->has_average_ms, &zone->average_ms);
    }
    out->zones_count = train_zone_count(&train->config);
}

void api_map_train_status(const Train *const train, const int64_t now_ms, ApiTrainStatus *const out) {
    const ApiTrainStatusHours hours = {.scheduled = train->hours_known, .open = train->hours_open};
    *out = (ApiTrainStatus){
        .state = api_map_train_states[train->state],
        .mode = train->mode == TRAIN_MODE_TIMETABLE ? API_TRAIN_STATUS_MODE_TIMETABLE : API_TRAIN_STATUS_MODE_MANUAL,
        .finishing = train->finishing,
        .direction = api_map_direction(train->direction),
        .speed = train->speed,
        .trips = train->trips,
        .has_problem = train->message != TRAIN_MESSAGE_NONE,
        .problem = api_map_train_problems[train->message],
        .running_ms = train->running_ms,
        .hours = hours,
        .has_time = train->minute != TRAIN_MINUTE_UNKNOWN,
    };
    api_map_zone(train->zone, &out->has_zone, &out->zone);
    api_map_zone(train_next_zone(train, train->zone), &out->has_next_zone, &out->next_zone);
    api_map_functions(train->functions, out->functions);
    api_map_timetable(train, now_ms, out);
    api_map_zone_stats(train, out);
    out->has_message = api_map_train_message(train, out->message, sizeof(out->message));
    if (out->has_time) train_clock_text(train->minute, out->time);
}

TrainDriveRequest api_map_train_drive(const ApiTrainDrive *const body) {
    const TrainDriveRequest request = {
        .set_speed = body->has_speed,
        .speed = body->speed,
        .set_direction = body->has_direction,
        .direction = api_map_loconet_direction(body->direction),
        .function_mask = body->has_functions ? body->functions.mask : 0,
        .functions = body->has_functions ? body->functions.values : 0,
    };
    return request;
}
