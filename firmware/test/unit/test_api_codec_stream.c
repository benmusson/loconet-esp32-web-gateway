/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "api_codec_stream.h"
#include "api_types.h"
#include "test.h"

static ApiVillageConfig whole;
static ApiVillageConfig streamed;

static size_t one_byte(void *const context, char *const buffer, const size_t size) {
    const char **const text = context;
    if (size == 0 || **text == '\0') return 0;
    buffer[0] = **text;
    (*text)++;
    return 1;
}

static bool decode_both(const char *const text, ApiError *const whole_error, ApiError *const streamed_error) {
    cJSON *const json = cJSON_Parse(text);
    const bool by_tree =
        json && api_codec_decode(&api_village_config_codec, json, &whole, API_CODEC_STRICT, whole_error);
    cJSON_Delete(json);
    const char *at = text;
    ApiCodecReader reader;
    api_codec_reader_init(&reader, one_byte, &at);
    const bool by_stream =
        api_codec_read(&api_village_config_codec, &reader, &streamed, API_CODEC_STRICT, streamed_error, NULL);
    TEST_ASSERT(by_tree == by_stream);
    return by_tree;
}

static void a_stream_decodes_as_the_tree_does(void) {
    ApiError a;
    ApiError b;
    TEST_ASSERT(decode_both(
        "{ \"buildings\": [ {\"id\":1,\"style\":\"inn\",\"x\":5,\"y\":90,\"name\":\"The \\\"Red\\\" "
        "Lion\",\"mirror\":true,"
        "\"lights\":{\"first_led\":2,\"led_count\":3,\"look\":{\"color\":[1,2,3],\"brightness\":9,\"effect\":\"Solid\"}"
        ","
        "\"schedule\":{\"on\":\"18:00\",\"off\":null}}}, {\"id\":2,\"style\":\"shop\",\"x\":6,\"y\":91,\"name\":\"\","
        "\"mirror\":false,\"lights\":null} ], \"track\": {\"pieces\": [], \"zones\": [{\"sensor\":3,\"start\":10}]},"
        "\"scenery\": [], \"scenery_saved\": true, \"unknown\": {\"deep\": [1, {\"x\": \"]\"}]} }",
        &a,
        &b
    ));
    TEST_ASSERT(memcmp(&whole, &streamed, sizeof(whole)) == 0);
    TEST_ASSERT(strcmp(streamed.buildings[0].name, "The \"Red\" Lion") == 0 && streamed.buildings[0].has_lights);
}

static void a_stream_refuses_as_the_tree_does(void) {
    static const char *const broken[] = {
        "{\"buildings\":[],\"scenery\":[],\"scenery_saved\":true}",
        "{\"buildings\":[{\"id\":1}],\"track\":{\"pieces\":[],\"zones\":[]},\"scenery\":[],\"scenery_saved\":true}",
        "{\"buildings\":[],\"track\":{\"pieces\":[],\"zones\":[]},\"scenery\":[{\"kind\":\"tree\",\"x\":5,\"y\":99,"
        "\"size\":300,\"tint\":0,\"mirror\":false}],\"scenery_saved\":true}",
        "{\"buildings\":7,\"track\":{\"pieces\":[],\"zones\":[]},\"scenery\":[],\"scenery_saved\":true}",
    };
    for (size_t i = 0; i < sizeof(broken) / sizeof(broken[0]); i++) {
        ApiError a = {.message = ""};
        ApiError b = {.message = ""};
        TEST_ASSERT(!decode_both(broken[i], &a, &b));
        TEST_ASSERT(strcmp(a.message, b.message) == 0);
    }
}

static void a_stream_refuses_broken_json(void) {
    const char *at = "{\"buildings\":[{\"id\":1,";
    ApiCodecReader reader;
    api_codec_reader_init(&reader, one_byte, &at);
    ApiError error;
    TEST_ASSERT(!api_codec_read(&api_village_config_codec, &reader, &streamed, API_CODEC_STRICT, &error, NULL));
    TEST_ASSERT(strcmp(error.message, "buildings: is not valid JSON") == 0);
}

static void a_stream_writes_as_the_tree_prints(void) {
    ApiError error;
    TEST_ASSERT(decode_both(
        "{\"buildings\":[{\"id\":1,\"style\":\"inn\",\"x\":5,\"y\":90,\"name\":\"\\u00e9\",\"mirror\":true,\"lights\":"
        "null}],"
        "\"track\":{\"pieces\":[],\"zones\":[]},\"scenery\":[],\"scenery_saved\":true}",
        &error,
        &error
    ));
    char *const printed = api_codec_print(api_village_config_to_json(&whole));
    ApiCodecWriter writer;
    api_codec_writer_init(&writer, NULL, NULL);
    TEST_ASSERT(api_codec_write(&api_village_config_codec, &whole, &writer, NULL) && writer.total == strlen(printed));
    free(printed);
}

static const Test tests[] = {
    {.name = "a stream decodes as the tree does", .run = a_stream_decodes_as_the_tree_does},
    {.name = "a stream refuses as the tree does", .run = a_stream_refuses_as_the_tree_does},
    {.name = "a stream refuses broken JSON", .run = a_stream_refuses_broken_json},
    {.name = "a stream writes as the tree prints", .run = a_stream_writes_as_the_tree_prints},
};

const TestSuite api_codec_stream_tests = {.name = "api codec stream", .tests = tests, .count = TEST_COUNT(tests)};
