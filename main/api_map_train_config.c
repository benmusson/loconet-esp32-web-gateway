/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>

#include "api_map_clock.h"
#include "api_map_layout.h"
#include "api_map_train.h"

static ApiTrainZone api_map_zone_out(const TrainZone *const zone) {
    ApiTrainZone out = {
        .sensor = zone->sensor,
        .station = zone->station,
        .approach_speed = zone->approach_speed,
        .stop_delay_s = zone->stop_delay_s,
        .timeout_s = zone->timeout_s,
    };
    snprintf(out.name, sizeof(out.name), "%s", zone->name);
    return out;
}

static TrainZone api_map_zone_in(const ApiTrainZone *const zone) {
    TrainZone out = {
        .sensor = zone->sensor,
        .station = zone->station,
        .approach_speed = zone->approach_speed,
        .stop_delay_s = zone->stop_delay_s,
        .timeout_s = zone->timeout_s,
    };
    snprintf(out.name, sizeof(out.name), "%s", zone->name);
    return out;
}

static ApiTrainFunction api_map_function_out(const TrainFunction *const function) {
    ApiTrainFunction out = {.number = function->number, .momentary = function->momentary};
    snprintf(out.label, sizeof(out.label), "%s", function->label);
    return out;
}

static TrainFunction api_map_function_in(const ApiTrainFunction *const function) {
    TrainFunction out = {.number = function->number, .momentary = function->momentary};
    snprintf(out.label, sizeof(out.label), "%s", function->label);
    return out;
}

static ApiTrainTimetable api_map_timetable_out(const TrainTimetable *const timetable) {
    const ApiTrainTimetable out = {
        .regular_speed = timetable->regular_speed,
        .leisurely_speed = timetable->leisurely_speed,
        .express_speed = timetable->express_speed,
        .dwell_min_s = timetable->dwell_min_s,
        .dwell_max_s = timetable->dwell_max_s,
        .reverse_percent = timetable->reverse_percent,
        .extra_laps_percent = timetable->extra_laps_percent,
        .extra_laps_max = timetable->extra_laps_max,
        .pace_percent = timetable->pace_percent,
    };
    return out;
}

static TrainTimetable api_map_timetable_in(const ApiTrainTimetable *const timetable) {
    const TrainTimetable out = {
        .regular_speed = timetable->regular_speed,
        .leisurely_speed = timetable->leisurely_speed,
        .express_speed = timetable->express_speed,
        .dwell_min_s = timetable->dwell_min_s,
        .dwell_max_s = timetable->dwell_max_s,
        .reverse_percent = timetable->reverse_percent,
        .extra_laps_percent = timetable->extra_laps_percent,
        .extra_laps_max = timetable->extra_laps_max,
        .pace_percent = timetable->pace_percent,
    };
    return out;
}

static ApiTrainHours api_map_hours_out(const TrainHours *const hours) {
    ApiTrainHours out = {.enabled = hours->enabled};
    api_map_clock_text(hours->open_minute, out.open);
    api_map_clock_text(hours->close_minute, out.close);
    snprintf(out.time_zone, sizeof(out.time_zone), "%s", hours->time_zone);
    return out;
}

static TrainHours api_map_hours_in(const ApiTrainHours *const hours) {
    TrainHours out = {
        .enabled = hours->enabled,
        .open_minute = api_map_clock_minute(hours->open),
        .close_minute = api_map_clock_minute(hours->close),
    };
    snprintf(out.time_zone, sizeof(out.time_zone), "%s", hours->time_zone);
    return out;
}

void api_map_train_config(const TrainConfig *const config, ApiTrainConfig *const out) {
    *out = (ApiTrainConfig){
        .address = config->address,
        .speed_limit = config->speed_limit,
        .has_lights_function = config->lights_function != TRAIN_NO_FUNCTION,
        .lights_function = config->lights_function == TRAIN_NO_FUNCTION ? 0 : config->lights_function,
        .zones_count = config->zone_count,
        .functions_count = config->function_count,
        .timetable = api_map_timetable_out(&config->timetable),
        .hours = api_map_hours_out(&config->hours),
        .guest_mode = config->guest_mode,
    };
    for (uint8_t i = 0; i < config->zone_count; i++) out->zones[i] = api_map_zone_out(&config->zones[i]);
    for (uint8_t i = 0; i < config->function_count; i++) {
        out->functions[i] = api_map_function_out(&config->functions[i]);
    }
}

void api_map_train_config_from_wire(const ApiTrainConfig *const wire, TrainConfig *const out) {
    *out = (TrainConfig){
        .address = wire->address,
        .speed_limit = wire->speed_limit,
        .lights_function = wire->has_lights_function ? wire->lights_function : TRAIN_NO_FUNCTION,
        .zone_count = (uint8_t)wire->zones_count,
        .function_count = (uint8_t)wire->functions_count,
        .timetable = api_map_timetable_in(&wire->timetable),
        .hours = api_map_hours_in(&wire->hours),
        .guest_mode = wire->guest_mode,
    };
    for (uint8_t i = 0; i < out->zone_count; i++) out->zones[i] = api_map_zone_in(&wire->zones[i]);
    for (uint8_t i = 0; i < out->function_count; i++) out->functions[i] = api_map_function_in(&wire->functions[i]);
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
