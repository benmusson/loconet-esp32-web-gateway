/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "array_count.h"
#include "lights_ws.h"
#include "test.h"

#define WS_BIG_FRAME 6144
#define WS_HUGE_FRAME 70000
#define WS_LARGEST_MESSAGE 1428

static const char ws_response[] = "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                                  "Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=\r\n\r\n";

static uint8_t ws_stream[WS_HUGE_FRAME + 64];

static size_t ws_server_frame(uint8_t *const out, const uint8_t opcode, const size_t length, const char fill) {
    size_t at = 0;
    out[at++] = (uint8_t)(0x80u | opcode);
    if (length < 126) {
        out[at++] = (uint8_t)length;
    } else if (length <= 0xFFFFu) {
        out[at++] = 126;
        out[at++] = (uint8_t)(length >> 8);
        out[at++] = (uint8_t)length;
    } else {
        out[at++] = 127;
        for (int i = 7; i >= 0; i--) out[at++] = (uint8_t)((uint64_t)length >> (i * 8));
    }
    memset(out + at, fill, length);
    return at + length;
}

static LightsWsEvent ws_feed(LightsWsReader *const reader, const uint8_t *data, size_t length, const size_t piece) {
    while (length > 0) {
        size_t used = 0;
        const size_t offered = length < piece ? length : piece;
        const LightsWsEvent event = lights_ws_read(reader, data, offered, &used);
        data += used;
        length -= used;
        if (event != LIGHTS_WS_READ_ALL) return event;
    }
    return LIGHTS_WS_READ_ALL;
}

static void an_address_splits_into_host_and_port(void) {
    char host[LIGHTS_WS_HOST_SIZE];
    uint16_t port = 0;
    TEST_ASSERT(lights_ws_address("wled-village.local", host, &port));
    TEST_ASSERT(strcmp(host, "wled-village.local") == 0 && port == 80);
    TEST_ASSERT(lights_ws_address("192.168.1.40:8080", host, &port));
    TEST_ASSERT(strcmp(host, "192.168.1.40") == 0 && port == 8080);
    TEST_ASSERT(!lights_ws_address("wled.local:", host, &port));
    TEST_ASSERT(!lights_ws_address("wled.local:70000", host, &port));
    TEST_ASSERT(!lights_ws_address(":80", host, &port));
}

static void the_key_is_base64(void) {
    char key[LIGHTS_WS_KEY_SIZE];
    lights_ws_key((const uint8_t *)"the sample nonce", key);
    TEST_ASSERT(strcmp(key, "dGhlIHNhbXBsZSBub25jZQ==") == 0);
}

static void the_request_upgrades_ws(void) {
    char request[256];
    const size_t length = lights_ws_request(request, sizeof(request), "localhost:5301", "dGhlIHNhbXBsZSBub25jZQ==");
    TEST_ASSERT(length == strlen(request));
    TEST_ASSERT(strncmp(request, "GET /ws HTTP/1.1\r\nHost: localhost:5301\r\n", 40) == 0);
    TEST_ASSERT(strstr(request, "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n") != NULL);
    TEST_ASSERT(length > 4 && strcmp(request + length - 4, "\r\n\r\n") == 0);
    TEST_ASSERT(lights_ws_request(request, 40, "localhost", "key") == 0);
}

static void a_handshake_ends_at_its_blank_line(void) {
    const size_t length = strlen(ws_response);
    TEST_ASSERT(lights_ws_head_end(ws_response, length) == length);
    TEST_ASSERT(lights_ws_head_end(ws_response, length - 1) == 0);
    TEST_ASSERT(lights_ws_head_accepted(ws_response, length));
    const char refused[] = "HTTP/1.1 404 Not Found\r\n\r\n";
    TEST_ASSERT(!lights_ws_head_accepted(refused, strlen(refused)));
    TEST_ASSERT(!lights_ws_head_accepted("HTTP/1.1 1010\r\n\r\n", 18));
}

static void a_big_first_frame_after_the_handshake_is_skipped(void) {
    const size_t head = strlen(ws_response);
    memcpy(ws_stream, ws_response, head);
    size_t length = head + ws_server_frame(ws_stream + head, LIGHTS_WS_TEXT, WS_BIG_FRAME, '{');
    length += ws_server_frame(ws_stream + length, LIGHTS_WS_PING, 2, 'p');
    const size_t end = lights_ws_head_end((const char *)ws_stream, length);
    TEST_ASSERT(end == head && lights_ws_head_accepted((const char *)ws_stream, end));
    const size_t pieces[] = {1, 7, 1428, WS_HUGE_FRAME};
    for (size_t i = 0; i < ARRAY_COUNT(pieces); i++) {
        LightsWsReader reader;
        lights_ws_reader_init(&reader);
        TEST_ASSERT(ws_feed(&reader, ws_stream + end, length - end, pieces[i]) == LIGHTS_WS_READ_PING);
        TEST_ASSERT(reader.control_length == 2 && memcmp(reader.control, "pp", 2) == 0);
    }
}

static void a_frame_with_a_64_bit_length_is_skipped(void) {
    size_t length = ws_server_frame(ws_stream, LIGHTS_WS_BINARY, WS_HUGE_FRAME, 'x');
    length += ws_server_frame(ws_stream + length, LIGHTS_WS_CLOSE, 0, 0);
    LightsWsReader reader;
    lights_ws_reader_init(&reader);
    TEST_ASSERT(ws_feed(&reader, ws_stream, length - 2, 1000) == LIGHTS_WS_READ_ALL);
    TEST_ASSERT(ws_feed(&reader, ws_stream + length - 2, 2, 1000) == LIGHTS_WS_READ_CLOSE);
}

static void a_masked_ping_is_unmasked(void) {
    const uint8_t frame[] = {0x89, 0x82, 1, 2, 3, 4, 'h' ^ 1, 'i' ^ 2};
    LightsWsReader reader;
    lights_ws_reader_init(&reader);
    TEST_ASSERT(ws_feed(&reader, frame, sizeof(frame), 3) == LIGHTS_WS_READ_PING);
    TEST_ASSERT(reader.control_length == 2 && memcmp(reader.control, "hi", 2) == 0);
}

static void a_long_control_frame_is_bad(void) {
    const uint8_t frame[] = {0x89, 126, 0, 200};
    LightsWsReader reader;
    lights_ws_reader_init(&reader);
    size_t used = 0;
    TEST_ASSERT(lights_ws_read(&reader, frame, sizeof(frame), &used) == LIGHTS_WS_READ_BAD);
}

static void a_client_frame_is_masked(void) {
    const uint8_t mask[LIGHTS_WS_MASK_BYTES] = {1, 2, 3, 4};
    uint8_t out[WS_LARGEST_MESSAGE + 8];
    TEST_ASSERT(lights_ws_frame(out, sizeof(out), LIGHTS_WS_TEXT, (const uint8_t *)"Hi", 2, mask) == 8);
    const uint8_t expected[] = {0x81, 0x82, 1, 2, 3, 4, 'H' ^ 1, 'i' ^ 2};
    TEST_ASSERT(memcmp(out, expected, sizeof(expected)) == 0);
    memset(ws_stream, 'a', WS_LARGEST_MESSAGE);
    TEST_ASSERT(lights_ws_frame(out, sizeof(out), LIGHTS_WS_TEXT, ws_stream, WS_LARGEST_MESSAGE, mask) == sizeof(out));
    TEST_ASSERT(out[1] == 0xFE && out[2] == 0x05 && out[3] == 0x94);
    TEST_ASSERT(lights_ws_frame(out, sizeof(out) - 1, LIGHTS_WS_TEXT, ws_stream, WS_LARGEST_MESSAGE, mask) == 0);
}

static const Test tests[] = {
    {.name = "an address splits into host and port", .run = an_address_splits_into_host_and_port},
    {.name = "the key is base64", .run = the_key_is_base64},
    {.name = "the request upgrades /ws", .run = the_request_upgrades_ws},
    {.name = "a handshake ends at its blank line", .run = a_handshake_ends_at_its_blank_line},
    {.name = "a big first frame after the handshake is skipped",
     .run = a_big_first_frame_after_the_handshake_is_skipped},
    {.name = "a frame with a 64-bit length is skipped", .run = a_frame_with_a_64_bit_length_is_skipped},
    {.name = "a masked ping is unmasked", .run = a_masked_ping_is_unmasked},
    {.name = "a long control frame is bad", .run = a_long_control_frame_is_bad},
    {.name = "a client frame is masked", .run = a_client_frame_is_masked},
};

const TestSuite lights_ws_tests = {.name = "lights_ws", .tests = tests, .count = TEST_COUNT(tests)};
