/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_routes.h"
#include "api_settings.h"
#include "village_settings.h"

static esp_err_t api_village_got(httpd_req_t *const req, const void *const reply) {
    return api_get_village_ok(req, reply);
}

static esp_err_t api_village_set(httpd_req_t *const req, const void *const reply) {
    return api_set_village_ok(req, reply);
}

esp_err_t api_get_village(httpd_req_t *const req) {
    return api_settings_get(req, &village_settings, api_village_got);
}

esp_err_t api_set_village(httpd_req_t *const req, const ApiVillageConfig *const body) {
    return api_settings_put(req, &village_settings, body, api_village_set, "The village can't be saved");
}
