/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>

#include "api_reply.h"
#include "api_routes.h"
#include "gateway_village.h"

typedef esp_err_t (*ApiVillageReply)(httpd_req_t *req, const ApiVillageSettings *body);

static esp_err_t api_village_reply(httpd_req_t *const req, const ApiVillageReply reply) {
    ApiVillageSettings *const settings = malloc(sizeof(ApiVillageSettings));
    if (!settings) return api_reply_no_memory(req);
    gateway_village_settings(settings);
    const esp_err_t result = reply(req, settings);
    free(settings);
    return result;
}

esp_err_t api_get_village(httpd_req_t *const req) {
    return api_village_reply(req, api_get_village_ok);
}

esp_err_t api_set_village(httpd_req_t *const req, const ApiVillageConfig *const body) {
    const char *const problem = gateway_village_problem(body);
    if (problem) return api_reply_bad_request(req, problem);
    if (gateway_village_configure(body) != ESP_OK) return api_reply_internal(req, "The village can't be saved");
    return api_village_reply(req, api_set_village_ok);
}
