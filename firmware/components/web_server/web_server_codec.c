/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>

#include "web_server.h"
#include "perf_counters.h"

typedef struct WebServerBody {
    httpd_req_t *req;
    size_t remaining;
} WebServerBody;

static size_t web_server_receive(void *const context, char *const buffer, const size_t size) {
    WebServerBody *const body = context;
    while (body->remaining > 0) {
        const int result = httpd_req_recv(body->req, buffer, size < body->remaining ? size : body->remaining);
        if (result == HTTPD_SOCK_ERR_TIMEOUT) continue;
        if (result <= 0) {
            body->remaining = 0;
            return 0;
        }
        body->remaining -= (size_t)result;
        return (size_t)result;
    }
    return 0;
}

static void web_server_drain(WebServerBody *const body) {
    char rest[64];
    while (web_server_receive(body, rest, sizeof(rest)) > 0) {
    }
}

bool web_server_read_codec(
    httpd_req_t *const req,
    const size_t max_size,
    const ApiCodecType *const type,
    void *const out,
    ApiError *const error
) {
    WebServerBody body = {.req = req, .remaining = req->content_len};
    if (body.remaining == 0 || body.remaining > max_size) {
        snprintf(
            error->message,
            sizeof(error->message),
            "body: must be a JSON object of at most %u bytes",
            (unsigned)max_size
        );
        return false;
    }
    ApiCodecReader reader;
    api_codec_reader_init(&reader, web_server_receive, &body);
    const bool read = api_codec_read(type, &reader, out, API_CODEC_STRICT, error, NULL);
    web_server_drain(&body);
    return read;
}

static bool web_server_send_chunk(void *const context, const char *const text, const size_t length) {
    return httpd_resp_send_chunk(context, text, (ssize_t)length) == ESP_OK;
}

esp_err_t web_server_send_with(
    httpd_req_t *const req,
    const char *const status,
    const ApiCodecWrite write,
    const void *const value
) {
    httpd_resp_set_status(req, status);
    httpd_resp_set_type(req, "application/json");
    ApiCodecWriter *const writer = perf_malloc(PERF_TAG_HTTP, sizeof(ApiCodecWriter));
    if (!writer) return httpd_resp_send_err(req, HTTPD_500_INTERNAL_SERVER_ERROR, "Out of memory");
    api_codec_writer_init(writer, web_server_send_chunk, req);
    const bool sent = write(value, writer) && api_codec_writer_end(writer);
    perf_free(writer);
    if (!sent) return ESP_FAIL;
    return httpd_resp_send_chunk(req, NULL, 0);
}

typedef struct WebServerTyped {
    const ApiCodecType *type;
    const void *value;
} WebServerTyped;

static bool web_server_write_typed(const void *const value, ApiCodecWriter *const writer) {
    const WebServerTyped *const typed = value;
    return api_codec_write(typed->type, typed->value, writer, NULL);
}

esp_err_t web_server_send_codec(
    httpd_req_t *const req,
    const char *const status,
    const ApiCodecType *const type,
    const void *const value
) {
    const WebServerTyped typed = {.type = type, .value = value};
    return web_server_send_with(req, status, web_server_write_typed, &typed);
}
