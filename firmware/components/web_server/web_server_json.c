/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>

#include "web_server.h"

esp_err_t web_server_send_json(httpd_req_t *const req, const char *const status, cJSON *const body) {
    char *const text = cJSON_PrintUnformatted(body);
    cJSON_Delete(body);
    if (!text) return httpd_resp_send_err(req, HTTPD_500_INTERNAL_SERVER_ERROR, "Out of memory");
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
