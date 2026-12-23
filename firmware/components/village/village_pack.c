/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_pack.h"

#define VILLAGE_PACK_ORDER(names) {names, sizeof(names) / sizeof(names[0])}

static const char *const village_pack_building_names[] = {"id", "style", "x", "y", "name", "mirror", "lights"};
static const char *const village_pack_lights_names[] = {"first_led", "led_count", "look", "schedule"};
static const char *const village_pack_look_names[] = {"color", "brightness", "effect"};
static const char *const village_pack_schedule_names[] = {"on", "off"};
static const char *const village_pack_scenery_names[] = {"kind", "x", "y", "size", "tint", "mirror"};
static const char *const village_pack_piece_names[] = {
    "kind",
    "x",
    "y",
    "heading",
    "length",
    "radius",
    "turn",
    "end_x",
    "end_y",
    "end_heading",
    "start_handle",
    "end_handle",
};
static const char *const village_pack_zone_names[] = {"sensor", "start"};

typedef struct VillagePackType {
    const ApiCodecType *type;
    ApiCodecOrder order;
} VillagePackType;

static const VillagePackType village_pack_types[] = {
    {&api_village_building_codec, VILLAGE_PACK_ORDER(village_pack_building_names)},
    {&api_village_lights_codec, VILLAGE_PACK_ORDER(village_pack_lights_names)},
    {&api_lights_look_codec, VILLAGE_PACK_ORDER(village_pack_look_names)},
    {&api_village_schedule_codec, VILLAGE_PACK_ORDER(village_pack_schedule_names)},
    {&api_village_scenery_codec, VILLAGE_PACK_ORDER(village_pack_scenery_names)},
    {&api_track_piece_codec, VILLAGE_PACK_ORDER(village_pack_piece_names)},
    {&api_track_zone_codec, VILLAGE_PACK_ORDER(village_pack_zone_names)},
};

const ApiCodecOrder *village_pack(const ApiCodecType *const type) {
    for (size_t i = 0; i < sizeof(village_pack_types) / sizeof(village_pack_types[0]); i++) {
        if (village_pack_types[i].type == type) return &village_pack_types[i].order;
    }
    return NULL;
}
