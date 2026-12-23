/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "web_server.h"

typedef struct WebServerError {
    const char *code;
    const char *message;
} WebServerError;

static bool web_server_write_error(const void *const value, ApiCodecWriter *const writer) {
    const WebServerError *const error = value;
    ApiCodecObject body = api_codec_object_begin(writer);
    api_codec_object_key(&body, "error");
    ApiCodecObject inner = api_codec_object_begin(writer);
    api_codec_object_key(&inner, "code");
    api_codec_write_string(writer, error->code);
    api_codec_object_key(&inner, "message");
    api_codec_write_string(writer, error->message);
    api_codec_object_end(&inner);
    api_codec_object_end(&body);
    return !writer->failed;
}

esp_err_t web_server_send_error(
    httpd_req_t *const req,
    const char *const status,
    const char *const code,
    const char *const message
) {
    const WebServerError error = {.code = code, .message = message};
    return web_server_send_with(req, status, web_server_write_error, &error);
}

esp_err_t web_server_send_no_content(httpd_req_t *const req) {
    httpd_resp_set_status(req, "204 No Content");
    return httpd_resp_send(req, NULL, 0);
}
