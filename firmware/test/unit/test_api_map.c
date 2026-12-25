/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_map_layout.h"
#include "api_map_packet.h"
#include "api_map_throttle.h"
#include "messages.h"
#include "json_codec.h"
#include "test.h"

static Layout layout;

static const cJSON *member(const cJSON *const object, const char *const name) {
    return cJSON_GetObjectItemCaseSensitive(object, name);
}

static void f9_to_f12_are_null_until_seen(void) {
    layout_init(&layout);
    const LocoNetMessageRaw read = message_slot_read(&(LocoNetMessageSlotData){.slot = 3, .address = 1234});
    layout_apply(&layout, &read, 30);
    ApiSlot slot;
    api_map_slot(&layout.slots[3], &slot);
    cJSON *const json = json_of(&api_slot_codec, &slot);
    const cJSON *const functions = member(json, "functions");
    TEST_ASSERT(cJSON_GetArraySize(functions) == 13);
    TEST_ASSERT(cJSON_IsBool(cJSON_GetArrayItem(functions, 8)) && cJSON_IsNull(cJSON_GetArrayItem(functions, 9)));
    TEST_ASSERT(member(json, "address")->valueint == 1234 && member(json, "updated_ms")->valueint == 30);
    cJSON_Delete(json);
}

static void a_slot_list_holds_only_slots_seen(void) {
    layout_init(&layout);
    const uint8_t numbers[] = {7, 3};
    for (int i = 0; i < 2; i++) {
        const LocoNetMessageRaw read = message_slot_read(&(LocoNetMessageSlotData){.slot = numbers[i]});
        layout_apply(&layout, &read, i);
    }
    ApiMapLayoutCursor cursor;
    const ApiSlotList list = api_map_slots(&cursor, &layout, NULL);
    cJSON *const json = json_written(api_slot_list_write, &list);
    TEST_ASSERT(cJSON_GetArraySize(json) == 2);
    TEST_ASSERT(member(cJSON_GetArrayItem(json, 0), "slot")->valueint == 3);
    TEST_ASSERT(member(cJSON_GetArrayItem(json, 1), "slot")->valueint == 7);
    cJSON_Delete(json);
}

static void a_packet_has_its_bytes_and_decoded_fields(void) {
    const LocoNetMessageRaw request = message_switch_request(12, LOCONET_SWITCH_DIRECTION_THROWN);
    ApiPacket packet;
    api_map_packet(&request, 50, &packet);
    cJSON *const json = json_of(&api_packet_codec, &packet);
    const cJSON *const fields = member(json, "fields");
    TEST_ASSERT(strcmp(member(json, "name")->valuestring, "SW_REQ") == 0);
    TEST_ASSERT(strncmp(member(json, "bytes")->valuestring, "B0 0B", 5) == 0);
    TEST_ASSERT(member(fields, "address")->valueint == 12);
    TEST_ASSERT(strcmp(member(fields, "direction")->valuestring, "thrown") == 0);
    cJSON_Delete(json);
}

static void a_drive_request_maps_to_a_throttle_drive(void) {
    const ApiDriveThrottleBody body = {
        .has_direction = true,
        .direction = API_DIRECTION_REVERSE,
        .has_functions = true,
        .functions = {.mask = 0x5u, .values = 0x1u},
    };
    const ThrottleDrive drive = api_map_throttle_drive(&body);
    TEST_ASSERT(!drive.set_speed && drive.set_direction && drive.direction == LOCONET_DIRECTION_REVERSE);
    TEST_ASSERT(drive.function_mask == 0x5u && drive.functions == 0x1u && !drive.emergency_stop);
}

static const Test tests[] = {
    {.name = "F9 to F12 are null until seen", .run = f9_to_f12_are_null_until_seen},
    {.name = "a slot list holds only slots seen", .run = a_slot_list_holds_only_slots_seen},
    {.name = "a packet has its bytes and decoded fields", .run = a_packet_has_its_bytes_and_decoded_fields},
    {.name = "a drive request maps to a throttle drive", .run = a_drive_request_maps_to_a_throttle_drive},
};

const TestSuite api_map_tests = {.name = "api map", .tests = tests, .count = TEST_COUNT(tests)};
