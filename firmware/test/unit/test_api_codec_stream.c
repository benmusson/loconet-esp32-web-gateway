/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "codec_print.h"
#include "api_types.h"
#include "test.h"

static ApiVillageConfig whole;
static ApiVillageConfig streamed;

static const char sample[] =
    "{ \"buildings\": [ {\"id\":1,\"style\":\"inn\",\"x\":5,\"y\":90,\"name\":\"The \\\"Red\\\" Lion "
    "\\u00e9\\ud83c\\udf84\","
    "\"mirror\":true,\"lights\":{\"first_led\":2,\"led_count\":3,\"look\":{\"color\":[1,2,3],\"brightness\":9,"
    "\"effect\":\"Solid\"},\"schedule\":{\"on\":\"18:00\",\"off\":null}}}, "
    "{\"id\":2,\"style\":\"shop\",\"x\":6,\"y\":91,"
    "\"name\":\"\",\"mirror\":false,\"lights\":null} ], \"track\": {\"pieces\": [], \"zones\": "
    "[{\"sensor\":3,\"start\":10}]},"
    "\"scenery\": [], \"scenery_saved\": true, \"unknown\": {\"deep\": [1, {\"x\": \"]\"}], \"n\": -1.5e3} }";

static size_t one_byte(void *const context, char *const buffer, const size_t size) {
    const char **const text = context;
    if (size == 0 || **text == '\0') return 0;
    buffer[0] = **text;
    (*text)++;
    return 1;
}

static bool read_slowly(const char *const text, ApiVillageConfig *const out, ApiError *const error) {
    const char *at = text;
    ApiCodecReader reader;
    api_codec_reader_init(&reader, one_byte, &at);
    return api_codec_read(&api_village_config_codec, &reader, out, API_CODEC_STRICT, error, NULL);
}

static bool village_write(const void *const value, ApiCodecWriter *const writer) {
    return api_codec_write(&api_village_config_codec, value, writer, NULL);
}

static void a_byte_at_a_time_reads_as_a_chunk_at_a_time(void) {
    ApiError error;
    TEST_ASSERT(api_codec_read_text(&api_village_config_codec, sample, &whole, API_CODEC_STRICT, &error));
    TEST_ASSERT(read_slowly(sample, &streamed, &error));
    TEST_ASSERT(memcmp(&whole, &streamed, sizeof(whole)) == 0);
    TEST_ASSERT(strcmp(streamed.buildings[0].name, "The \"Red\" Lion \xc3\xa9\xf0\x9f\x8e\x84") == 0);
    TEST_ASSERT(streamed.buildings[0].has_lights && !streamed.buildings[1].has_lights);
    TEST_ASSERT(streamed.buildings[0].lights.schedule.has_on && !streamed.buildings[0].lights.schedule.has_off);
}

static void broken_json_is_refused_and_marked(void) {
    const char *at = "{\"buildings\":[{\"id\":1,";
    ApiCodecReader reader;
    api_codec_reader_init(&reader, one_byte, &at);
    ApiError error;
    TEST_ASSERT(!api_codec_read(&api_village_config_codec, &reader, &streamed, API_CODEC_STRICT, &error, NULL));
    TEST_ASSERT(reader.broken);
    TEST_ASSERT(!api_codec_read_text(&api_village_config_codec, "{\"scenery_saved\":tru}", &streamed, 0, &error));
    TEST_ASSERT(!api_codec_read_text(&api_village_config_codec, "{\"scenery_saved\" true}", &streamed, 0, &error));
}

static void what_is_written_reads_back_the_same(void) {
    ApiError error;
    TEST_ASSERT(api_codec_read_text(&api_village_config_codec, sample, &whole, API_CODEC_STRICT, &error));
    char *const text = api_codec_print(village_write, &whole);
    TEST_ASSERT(text && strstr(text, "\"name\":\"The \\\"Red\\\" Lion \xc3\xa9\xf0\x9f\x8e\x84\"") != NULL);
    TEST_ASSERT(api_codec_read_text(&api_village_config_codec, text, &streamed, API_CODEC_STRICT, &error));
    TEST_ASSERT(memcmp(&whole, &streamed, sizeof(whole)) == 0);
    char *const again = api_codec_print(village_write, &streamed);
    TEST_ASSERT(strcmp(text, again) == 0);
    free(again);
    free(text);
}

static void a_value_is_found_by_its_path(void) {
    char found[32];
    TEST_ASSERT(api_codec_find(sample, "track.zones.0.sensor", found, sizeof(found)) && strcmp(found, "3") == 0);
    TEST_ASSERT(api_codec_find(sample, "buildings.1.style", found, sizeof(found)) && strcmp(found, "shop") == 0);
    TEST_ASSERT(api_codec_find(sample, "unknown.n", found, sizeof(found)) && strcmp(found, "-1.5e3") == 0);
    TEST_ASSERT(!api_codec_find(sample, "track.zones.1", found, sizeof(found)));
    TEST_ASSERT(!api_codec_find(sample, "nothing", found, sizeof(found)));
}

static void a_whole_number_is_found_by_its_path(void) {
    int64_t value = 0;
    TEST_ASSERT(api_codec_find_integer(sample, "track.zones.0.sensor", &value) && value == 3);
    TEST_ASSERT(api_codec_find_integer("{\"a\":-12}", "a", &value) && value == -12);
    TEST_ASSERT(!api_codec_find_integer(sample, "unknown.n", &value));
    TEST_ASSERT(!api_codec_find_integer("{\"a\":99999999999999999999}", "a", &value));
    TEST_ASSERT(!api_codec_find_integer("{\"a\":true}", "a", &value) && !api_codec_find_integer("{}", "a", &value));
}

static void a_saved_version_must_be_a_whole_number(void) {
    ApiVillageConfig config;
    ApiError error;
    const ApiCodecSaved saved = {.type = &api_village_config_codec, .version = 2, .pack = NULL, .problem = NULL};
    TEST_ASSERT(api_codec_parse_saved(&saved, "{\"version\":2}", &config, &error));
    TEST_ASSERT(!api_codec_parse_saved(&saved, "{\"version\":\"2x\"}", &config, &error));
    TEST_ASSERT(!api_codec_parse_saved(&saved, "{\"version\":2.5}", &config, &error));
}

static bool network_reads(const char *const text) {
    ApiSetNetworkBody body;
    ApiError error;
    return api_codec_read_text(&api_set_network_body_codec, text, &body, API_CODEC_STRICT, &error);
}

static bool address_reads(const char *const text) {
    ApiAcquireThrottleBody body;
    ApiError error;
    return api_codec_read_text(&api_acquire_throttle_body_codec, text, &body, API_CODEC_STRICT, &error);
}

static void only_json_text_is_read(void) {
    TEST_ASSERT(network_reads("{\"ssid\":\"caf\xc3\xa9 \xe2\x82\xac \xf0\x9f\x8e\x84\"}"));
    TEST_ASSERT(!network_reads("{\"ssid\":\"\xc0\xaf\"}"));
    TEST_ASSERT(!network_reads("{\"ssid\":\"\xed\xa0\x80\"}"));
    TEST_ASSERT(!network_reads("{\"ssid\":\"\xf4\x90\x80\x80\"}"));
    TEST_ASSERT(!network_reads("{\"ssid\":\"\xff\"}"));
    TEST_ASSERT(!network_reads("{\"ssid\":\"\xe2\x82\"}"));
    TEST_ASSERT(!network_reads("{\"ssid\":\"a\tb\"}"));
    TEST_ASSERT(address_reads("{\"address\":30}") && address_reads("{\"address\":3e1}"));
    TEST_ASSERT(!address_reads("{\"address\":03}") && !address_reads("{\"address\":+3}"));
    TEST_ASSERT(!address_reads("{\"address\":3.}") && !address_reads("{\"address\":.5}"));
    TEST_ASSERT(!address_reads("{\"address\":-}") && !address_reads("{\"address\":1e}"));
}

static const Test tests[] = {
    {.name = "a byte at a time reads as a chunk at a time", .run = a_byte_at_a_time_reads_as_a_chunk_at_a_time},
    {.name = "broken JSON is refused and marked", .run = broken_json_is_refused_and_marked},
    {.name = "what is written reads back the same", .run = what_is_written_reads_back_the_same},
    {.name = "a value is found by its path", .run = a_value_is_found_by_its_path},
    {.name = "only JSON text is read", .run = only_json_text_is_read},
    {.name = "a whole number is found by its path", .run = a_whole_number_is_found_by_its_path},
    {.name = "a saved version must be a whole number", .run = a_saved_version_must_be_a_whole_number},
};

const TestSuite api_codec_stream_tests = {.name = "api codec stream", .tests = tests, .count = TEST_COUNT(tests)};
