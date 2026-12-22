/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_worst.h"

#include <string.h>

static ApiVillageBuilding village_worst_building(const size_t index) {
    ApiVillageBuilding building = {
        .id = (uint16_t)(65535 - index),
        .style = API_VILLAGE_STYLE_TOWNHOUSE,
        .x = 800,
        .y = 340,
        .mirror = true,
        .has_lights = true,
        .lights = {
            .first_led = (uint16_t)(1000 + index % 23),
            .led_count = 32,
            .look = {.color = {255, 255, 255, 255}, .color_count = 4, .brightness = 255},
            .schedule = {.has_on = true, .on = "23:59", .has_off = true, .off = "23:58"},
        },
    };
    memset(building.name, 'W', sizeof(building.name) - 1);
    memset(building.lights.look.effect, 'E', sizeof(building.lights.look.effect) - 1);
    return building;
}

static ApiTrackSegment village_worst_segment(void) {
    return (ApiTrackSegment){
        .kind = API_TRACK_SEGMENT_KIND_STRAIGHT,
        .length = 2000,
        .radius = 2000,
        .turn = -360,
        .x = 800,
        .y = 340,
        .heading = 359,
        .start_handle = 800,
        .end_handle = 800,
    };
}

void village_worst(VillageConfig *const out) {
    village_default_config(out);
    out->buildings_count = VILLAGE_BUILDING_LIMIT;
    for (size_t i = 0; i < VILLAGE_BUILDING_LIMIT; i++) out->buildings[i] = village_worst_building(i);
    out->track.start = (ApiTrackStart){.x = 800, .y = 340, .heading = 359};
    out->track.segments_count = VILLAGE_TRACK_SEGMENT_LIMIT;
    for (size_t i = 0; i < VILLAGE_TRACK_SEGMENT_LIMIT; i++) out->track.segments[i] = village_worst_segment();
    out->track.zones_count = VILLAGE_TRACK_ZONE_LIMIT;
    for (size_t i = 0; i < VILLAGE_TRACK_ZONE_LIMIT; i++) {
        out->track.zones[i] = (ApiTrackZone){.sensor = (uint16_t)(2048 - i), .start = 9999};
    }
    out->scenery_count = VILLAGE_SCENERY_LIMIT;
    for (size_t i = 0; i < VILLAGE_SCENERY_LIMIT; i++) {
        out->scenery[i] = (ApiVillageScenery){
            .kind = API_VILLAGE_SCENERY_KIND_CHRISTMAS_TREE,
            .x = 800,
            .y = 340,
            .size = 150,
            .tint = 11,
            .mirror = true,
        };
    }
    out->scenery_saved = true;
}
