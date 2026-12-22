/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_pack.h"

#include <stddef.h>

typedef struct VillagePackShape VillagePackShape;

typedef struct VillagePackField {
    const char *name;
    const VillagePackShape *shape;
} VillagePackField;

struct VillagePackShape {
    const VillagePackField *fields;
    size_t count;
};

#define VILLAGE_PACK_SHAPE(fields) {fields, sizeof(fields) / sizeof(fields[0])}

static const VillagePackField village_pack_look_fields[] = {{"color", NULL}, {"brightness", NULL}, {"effect", NULL}};
static const VillagePackShape village_pack_look = VILLAGE_PACK_SHAPE(village_pack_look_fields);

static const VillagePackField village_pack_schedule_fields[] = {{"on", NULL}, {"off", NULL}};
static const VillagePackShape village_pack_schedule = VILLAGE_PACK_SHAPE(village_pack_schedule_fields);

static const VillagePackField village_pack_lights_fields[] = {
    {"first_led", NULL},
    {"led_count", NULL},
    {"look", &village_pack_look},
    {"schedule", &village_pack_schedule},
};
static const VillagePackShape village_pack_lights = VILLAGE_PACK_SHAPE(village_pack_lights_fields);

static const VillagePackField village_pack_building_fields[] = {
    {"id", NULL},
    {"style", NULL},
    {"x", NULL},
    {"y", NULL},
    {"name", NULL},
    {"mirror", NULL},
    {"lights", &village_pack_lights},
};
static const VillagePackShape village_pack_building = VILLAGE_PACK_SHAPE(village_pack_building_fields);

static const VillagePackField village_pack_segment_fields[] = {
    {"kind", NULL},
    {"length", NULL},
    {"radius", NULL},
    {"turn", NULL},
    {"x", NULL},
    {"y", NULL},
    {"heading", NULL},
    {"start_handle", NULL},
    {"end_handle", NULL},
};
static const VillagePackShape village_pack_segment = VILLAGE_PACK_SHAPE(village_pack_segment_fields);

static const VillagePackField village_pack_piece_fields[] = {
    {"kind", NULL},
    {"x", NULL},
    {"y", NULL},
    {"heading", NULL},
    {"length", NULL},
    {"radius", NULL},
    {"turn", NULL},
    {"end_x", NULL},
    {"end_y", NULL},
    {"end_heading", NULL},
    {"start_handle", NULL},
    {"end_handle", NULL},
};
static const VillagePackShape village_pack_piece = VILLAGE_PACK_SHAPE(village_pack_piece_fields);

static const VillagePackField village_pack_zone_fields[] = {{"sensor", NULL}, {"start", NULL}};
static const VillagePackShape village_pack_zone = VILLAGE_PACK_SHAPE(village_pack_zone_fields);

static const VillagePackField village_pack_scenery_fields[] = {
    {"kind", NULL},
    {"x", NULL},
    {"y", NULL},
    {"size", NULL},
    {"tint", NULL},
    {"mirror", NULL},
};
static const VillagePackShape village_pack_scenery = VILLAGE_PACK_SHAPE(village_pack_scenery_fields);

static cJSON *village_pack_object(cJSON *const object, const VillagePackShape *const shape) {
    if (!cJSON_IsObject(object)) return object;
    cJSON *const array = cJSON_CreateArray();
    for (size_t i = 0; i < shape->count; i++) {
        const VillagePackField *const field = &shape->fields[i];
        cJSON *const value = cJSON_DetachItemFromObjectCaseSensitive(object, field->name);
        if (!value) {
            cJSON_AddItemToArray(array, cJSON_CreateNull());
        } else {
            cJSON_AddItemToArray(array, field->shape ? village_pack_object(value, field->shape) : value);
        }
    }
    cJSON_Delete(object);
    return array;
}

static cJSON *village_unpack_array(cJSON *const array, const VillagePackShape *const shape) {
    if (!cJSON_IsArray(array)) return array;
    cJSON *const object = cJSON_CreateObject();
    for (size_t i = 0; i < shape->count; i++) {
        const VillagePackField *const field = &shape->fields[i];
        cJSON *const value = cJSON_DetachItemFromArray(array, 0);
        if (!value || cJSON_IsNull(value)) {
            cJSON_Delete(value);
            continue;
        }
        cJSON_AddItemToObject(object, field->name, field->shape ? village_unpack_array(value, field->shape) : value);
    }
    cJSON_Delete(array);
    return object;
}

typedef cJSON *(*VillagePackStep)(cJSON *item, const VillagePackShape *shape);

static void village_pack_list(
    cJSON *const parent,
    const char *const name,
    const VillagePackShape *const shape,
    const VillagePackStep step
) {
    cJSON *const list = cJSON_DetachItemFromObjectCaseSensitive(parent, name);
    if (!cJSON_IsArray(list)) {
        if (list) cJSON_AddItemToObject(parent, name, list);
        return;
    }
    cJSON *const changed = cJSON_CreateArray();
    while (cJSON_GetArraySize(list) > 0) cJSON_AddItemToArray(changed, step(cJSON_DetachItemFromArray(list, 0), shape));
    cJSON_Delete(list);
    cJSON_AddItemToObject(parent, name, changed);
}

static void village_pack_lists(cJSON *const json, const VillagePackStep step) {
    village_pack_list(json, "buildings", &village_pack_building, step);
    village_pack_list(json, "scenery", &village_pack_scenery, step);
    cJSON *const track = cJSON_GetObjectItemCaseSensitive(json, "track");
    if (!cJSON_IsObject(track)) return;
    village_pack_list(track, "segments", &village_pack_segment, step);
    village_pack_list(track, "pieces", &village_pack_piece, step);
    village_pack_list(track, "zones", &village_pack_zone, step);
}

void village_pack(cJSON *const json) {
    village_pack_lists(json, village_pack_object);
}

void village_unpack(cJSON *const json) {
    village_pack_lists(json, village_unpack_array);
}
