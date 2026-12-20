/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "web_server.h"

esp_err_t web_server_send_json(httpd_req_t *const req, const char *const status, cJSON *const body) {
    char *const text = cJSON_PrintUnformatted(body);
    cJSON_Delete(body);
    if (!text) {
        return httpd_resp_send_err(req, HTTPD_500_INTERNAL_SERVER_ERROR, "Out of memory");
    }
    httpd_resp_set_status(req, status);
    httpd_resp_set_type(req, "application/json");
    const esp_err_t result = httpd_resp_sendstr(req, text);
    free(text);
    return result;
}

esp_err_t web_server_send_error(
    httpd_req_t *const req,
    const char *const status,
    const char *const code,
    const char *const message
) {
    cJSON *const error = cJSON_CreateObject();
    cJSON_AddStringToObject(error, "code", code);
    cJSON_AddStringToObject(error, "message", message);
    cJSON *const body = cJSON_CreateObject();
    cJSON_AddItemToObject(body, "error", error);
    return web_server_send_json(req, status, body);
}

esp_err_t web_server_send_no_content(httpd_req_t *const req) {
    httpd_resp_set_status(req, "204 No Content");
    return httpd_resp_send(req, NULL, 0);
}

static bool web_server_receive_all(httpd_req_t *const req, char *const buffer, const size_t size) {
    size_t received = 0;
    while (received < size) {
        const int result = httpd_req_recv(req, buffer + received, size - received);
        if (result == HTTPD_SOCK_ERR_TIMEOUT) {
            continue;
        }
        if (result <= 0) {
            return false;
        }
        received += (size_t)result;
    }
    return true;
}

cJSON *web_server_read_json(httpd_req_t *const req, const size_t max_size) {
    const size_t size = req->content_len;
    if (size == 0 || size > max_size) {
        return NULL;
    }
    char *const buffer = malloc(size + 1);
    if (!buffer) {
        return NULL;
    }
    cJSON *body = NULL;
    if (web_server_receive_all(req, buffer, size)) {
        buffer[size] = '\0';
        body = cJSON_Parse(buffer);
    }
    free(buffer);
    return body;
}

bool web_server_path_integer(const httpd_req_t *const req, long *const out) {
    const size_t path_length = strcspn(req->uri, "?#");
    const char *segment = req->uri + path_length;
    while (segment > req->uri && segment[-1] != '/') {
        segment--;
    }
    if (segment == req->uri + path_length) {
        return false;
    }
    long value = 0;
    for (const char *digit = segment; digit < req->uri + path_length; digit++) {
        if (*digit < '0' || *digit > '9' || value > 100000) {
            return false;
        }
        value = value * 10 + (*digit - '0');
    }
    *out = value;
    return true;
}
