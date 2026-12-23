/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "test.h"
#include "village_board_v5.h"
#include "village_pack.h"
#include "village_saved.h"
#include "village_worst.h"

static ApiError error;
static VillageConfig config;
static VillageConfig read;

static ApiVillageBuilding building(const uint16_t id, const ApiVillageStyle style, const uint16_t x) {
    ApiVillageBuilding built = api_village_building_default;
    built.id = id;
    built.style = style;
    built.x = x;
    built.y = 79;
    return built;
}

static void a_full_village_comes_back_the_same(void) {
    village_default_config(&config);
    config.buildings_count = VILLAGE_BUILDING_LIMIT;
    for (size_t i = 0; i < VILLAGE_BUILDING_LIMIT; i++) {
        config.buildings[i] = building((uint16_t)(i + 1), (ApiVillageStyle)(i % API_VILLAGE_STYLE_COUNT), (uint16_t)i);
        strcpy(config.buildings[i].name, "Fezziwig's Warehouse");
        config.buildings[i].has_lights = i < 32;
        config.buildings[i].lights = api_village_lights_default;
        config.buildings[i].lights.first_led = (uint16_t)(i * 7);
    }
    config.buildings[3].mirror = true;
    config.buildings[5].lights.schedule = (ApiVillageSchedule){.has_off = true, .off = "21:00"};
    config.track.pieces_count = VILLAGE_TRACK_PIECE_LIMIT;
    for (size_t i = 0; i < VILLAGE_TRACK_PIECE_LIMIT; i++) {
        config.track.pieces[i] = (ApiTrackPiece){
            .kind = API_TRACK_PIECE_KIND_FLEX,
            .x = (uint16_t)(i * 12),
            .y = 300,
            .heading = 359,
            .end_x = (uint16_t)(i * 12 + 6),
            .end_y = 310,
            .end_heading = 1,
            .start_handle = 800,
            .end_handle = 800,
        };
    }
    config.track.zones_count = VILLAGE_TRACK_ZONE_LIMIT;
    for (size_t i = 0; i < VILLAGE_TRACK_ZONE_LIMIT; i++) {
        config.track.zones[i] = (ApiTrackZone){.sensor = (uint16_t)(i + 1), .start = (uint16_t)(i * 600)};
    }
    config.scenery_count = VILLAGE_SCENERY_LIMIT;
    for (size_t i = 0; i < VILLAGE_SCENERY_LIMIT; i++) {
        config.scenery[i] = (ApiVillageScenery){
            .kind = (ApiVillageSceneryKind)(i % API_VILLAGE_SCENERY_KIND_COUNT),
            .x = (uint16_t)(i * 5),
            .y = 300,
            .size = 150,
            .tint = 11,
            .mirror = true,
        };
    }
    config.scenery_saved = true;
    char *const text = api_codec_print_saved(&village_saved, &config);
    TEST_ASSERT(strstr(text, "\"version\":5") != NULL && strlen(text) < VILLAGE_SAVED_MOST);
    TEST_ASSERT(api_codec_parse_saved(&village_saved, text, &read, &error));
    free(text);
    TEST_ASSERT(read.buildings_count == VILLAGE_BUILDING_LIMIT && read.buildings[3].mirror);
    TEST_ASSERT(read.buildings[6].style == API_VILLAGE_STYLE_CHURCH && read.buildings[6].x == 6);
    TEST_ASSERT(
        read.buildings[5].lights.schedule.has_off && strcmp(read.buildings[5].lights.schedule.off, "21:00") == 0
    );
    TEST_ASSERT(!read.buildings[5].lights.schedule.has_on);
    TEST_ASSERT(read.buildings[31].has_lights && read.buildings[31].lights.first_led == 217);
    TEST_ASSERT(!read.buildings[32].has_lights && strcmp(read.buildings[40].name, "Fezziwig's Warehouse") == 0);
    TEST_ASSERT(read.track.pieces_count == VILLAGE_TRACK_PIECE_LIMIT && read.track.pieces[63].x == 756);
    TEST_ASSERT(read.track.pieces[63].end_x == 762 && read.track.pieces[63].end_heading == 1);
    TEST_ASSERT(read.track.zones_count == VILLAGE_TRACK_ZONE_LIMIT && read.track.zones[15].start == 9000);
    TEST_ASSERT(read.scenery_count == VILLAGE_SCENERY_LIMIT && read.scenery_saved);
    TEST_ASSERT(read.scenery[159].x == 795 && read.scenery[159].size == 150 && read.scenery[159].mirror);
}

static void a_layout_from_before_scenery_leaves_it_to_the_app(void) {
    TEST_ASSERT(api_codec_parse_saved(
        &village_saved,
        "{\"version\":3,\"buildings\":[{\"id\":7,\"style\":\"inn\",\"x\":10,\"y\":90}]}",
        &read,
        &error
    ));
    TEST_ASSERT(read.buildings_count == 1 && read.scenery_count == 0 && !read.scenery_saved);
}

static void a_layout_from_before_the_track_takes_the_default_loop(void) {
    TEST_ASSERT(api_codec_parse_saved(
        &village_saved,
        "{\"version\":2,\"buildings\":[{\"id\":7,\"style\":\"inn\",\"x\":10,\"y\":90}]}",
        &read,
        &error
    ));
    TEST_ASSERT(read.buildings_count == 1);
    TEST_ASSERT(read.track.pieces_count == api_village_track_default.pieces_count && read.track.pieces_count > 0);
    TEST_ASSERT(read.track.pieces[0].x == 378 && read.track.pieces[0].y == 170 && read.track.zones_count == 0);
    TEST_ASSERT(memcmp(read.track.pieces, api_village_track_default.pieces, sizeof(read.track.pieces)) == 0);
}

static void missing_values_take_the_defaults(void) {
    TEST_ASSERT(api_codec_parse_saved(&village_saved, "{\"version\":1}", &read, &error) && read.buildings_count == 0);
    TEST_ASSERT(api_codec_parse_saved(
        &village_saved,
        "{\"buildings\":[{\"id\":7,\"style\":\"inn\",\"x\":10,\"y\":90,\"lights\":{\"first_led\":3}}]}",
        &read,
        &error
    ));
    TEST_ASSERT(read.buildings_count == 1 && read.buildings[0].name[0] == '\0' && !read.buildings[0].mirror);
    TEST_ASSERT(read.buildings[0].has_lights && read.buildings[0].lights.led_count == 7);
    TEST_ASSERT(strcmp(read.buildings[0].lights.look.effect, "Candle Multi") == 0);
    TEST_ASSERT(!read.buildings[0].lights.schedule.has_on && !read.buildings[0].lights.schedule.has_off);
}

static void unknown_or_broken_layouts_are_refused(void) {
    TEST_ASSERT(
        !api_codec_parse_saved(&village_saved, "{\"version\":6}", &read, &error)
        && strstr(error.message, "version 6") != NULL
    );
    TEST_ASSERT(
        !api_codec_parse_saved(&village_saved, "[1]", &read, &error)
        && !api_codec_parse_saved(&village_saved, "{", &read, &error)
    );
    TEST_ASSERT(!api_codec_parse_saved(
        &village_saved,
        "{\"buildings\":[{\"id\":1,\"style\":\"inn\",\"x\":1,\"y\":90},{\"id\":1,\"style\":\"shop\",\"x\":2,\"y\":90}]"
        "}",
        &read,
        &error
    ));
    TEST_ASSERT(strcmp(error.message, "Two buildings share an id") == 0);
}

static void the_largest_village_saves_twice_over(void) {
    village_worst(&config);
    char *const text = api_codec_print_saved(&village_saved, &config);
    TEST_ASSERT(strlen(text) <= VILLAGE_SAVED_MOST);
    TEST_ASSERT(api_codec_parse_saved(&village_saved, text, &read, &error));
    char *const again = api_codec_print_saved(&village_saved, &read);
    TEST_ASSERT(strcmp(text, again) == 0);
    free(again);
    free(text);
}

static void a_layout_saved_with_objects_still_reads(void) {
    TEST_ASSERT(api_codec_parse_saved(
        &village_saved,
        "{\"version\":4,\"buildings\":[{\"id\":7,\"style\":\"inn\",\"x\":10,\"y\":90,\"name\":\"Inn\"}],"
        "\"scenery\":[{\"kind\":\"lamp\",\"x\":5,\"y\":99}],\"scenery_saved\":true}",
        &read,
        &error
    ));
    TEST_ASSERT(read.buildings_count == 1 && strcmp(read.buildings[0].name, "Inn") == 0);
    TEST_ASSERT(read.scenery_count == 1 && read.scenery[0].size == 100 && read.scenery_saved);
}

static void a_board_saved_before_free_pieces_keeps_its_village_on_the_default_track(void) {
    TEST_ASSERT(api_codec_parse_saved(&village_saved, village_board_v5, &read, &error));
    TEST_ASSERT(read.buildings_count == 44 && read.scenery_count == 61 && read.scenery_saved);
    TEST_ASSERT(read.buildings[0].style == API_VILLAGE_STYLE_TIMBERED && read.buildings[0].x == 119);
    TEST_ASSERT(read.buildings[0].has_lights && read.buildings[0].lights.led_count == 7);
    TEST_ASSERT(read.buildings[0].lights.look.brightness == 192);
    TEST_ASSERT(read.buildings[1].id == 2 && read.buildings[1].x == 734 && !read.buildings[1].has_lights);
    TEST_ASSERT(read.track.pieces_count == api_village_track_default.pieces_count);
    TEST_ASSERT(memcmp(read.track.pieces, api_village_track_default.pieces, sizeof(read.track.pieces)) == 0);
}

static bool is_field(const ApiCodecType *const type, const char *const name) {
    for (size_t i = 0; i < type->field_count; i++) {
        if (strcmp(type->fields[i].name, name) == 0) return true;
    }
    return false;
}

static void every_packed_name_is_a_field_of_its_type(void) {
    TEST_ASSERT(village_pack_type_count > 0);
    for (size_t i = 0; i < village_pack_type_count; i++) {
        const VillagePackType *const packed = &village_pack_types[i];
        TEST_ASSERT(village_pack(packed->type) == &packed->order);
        for (size_t j = 0; j < packed->order.count; j++) {
            TEST_ASSERT(is_field(packed->type, packed->order.names[j]));
        }
    }
}

static const Test tests[] = {
    {.name = "every packed name is a field of its type", .run = every_packed_name_is_a_field_of_its_type},
    {.name = "a board saved before free pieces keeps its village on the default track",
     .run = a_board_saved_before_free_pieces_keeps_its_village_on_the_default_track},
    {.name = "the largest village saves twice over", .run = the_largest_village_saves_twice_over},
    {.name = "a layout saved with objects still reads", .run = a_layout_saved_with_objects_still_reads},
    {.name = "a full village comes back the same", .run = a_full_village_comes_back_the_same},
    {.name = "missing values take the defaults", .run = missing_values_take_the_defaults},
    {.name = "a layout from before the track takes the default loop",
     .run = a_layout_from_before_the_track_takes_the_default_loop},
    {.name = "a layout from before scenery leaves it to the app",
     .run = a_layout_from_before_scenery_leaves_it_to_the_app},
    {.name = "unknown or broken layouts are refused", .run = unknown_or_broken_layouts_are_refused},
};

const TestSuite village_saved_tests = {.name = "village saved", .tests = tests, .count = TEST_COUNT(tests)};
