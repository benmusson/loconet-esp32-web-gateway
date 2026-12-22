/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_reply.h"
#include "api_routes.h"
#include "gateway_village.h"

esp_err_t api_get_village(httpd_req_t *const req) {
    return gateway_village_reply(req, api_get_village_ok);
}

esp_err_t api_set_village(httpd_req_t *const req, const ApiVillageConfig *const body) {
    const char *const problem = gateway_village_problem(body);
    if (problem) return api_reply_bad_request(req, problem);
    if (gateway_village_configure(body) != ESP_OK) return api_reply_internal(req, "The village can't be saved");
    return gateway_village_reply(req, api_set_village_ok);
}
