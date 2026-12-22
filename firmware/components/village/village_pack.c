/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_pack.h"

#include <stddef.h>
#include <string.h>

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

typedef struct VillagePackList {
    const char *name;
    const VillagePackShape *shape;
} VillagePackList;

static const VillagePackList village_pack_lists[] = {
    {"buildings", &village_pack_building},
    {"scenery", &village_pack_scenery},
    {"pieces", &village_pack_piece},
    {"zones", &village_pack_zone},
};

static const VillagePackShape *village_pack_shape(const char *const list) {
    for (size_t i = 0; i < sizeof(village_pack_lists) / sizeof(village_pack_lists[0]); i++) {
        if (strcmp(village_pack_lists[i].name, list) == 0) return village_pack_lists[i].shape;
    }
    return NULL;
}

cJSON *village_pack_item(const char *const list, cJSON *const item) {
    const VillagePackShape *const shape = village_pack_shape(list);
    return shape ? village_pack_object(item, shape) : item;
}

cJSON *village_unpack_item(const char *const list, cJSON *const item) {
    const VillagePackShape *const shape = village_pack_shape(list);
    return shape ? village_unpack_array(item, shape) : item;
}
