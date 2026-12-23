/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>

#include "api_reply.h"
#include "api_routes.h"
#include "gateway_lights.h"
#include "lights_discover.h"
#include "perf_counters.h"

#define API_LIGHTS_NO_HOUSE "No building with lights has that id"
#define API_LIGHTS_NOT_CONNECTED "The lights board isn't connected"

typedef struct ApiLightsEffectWalk {
    const LightsEffects *effects;
    LightsEffectCursor cursor;
} ApiLightsEffectWalk;

esp_err_t api_get_lights(httpd_req_t *const req) {
    ApiLightsStatus status;
    gateway_lights_status(&status);
    return api_get_lights_ok(req, &status);
}

esp_err_t api_switch_lights(httpd_req_t *const req, const ApiLightsSwitch *const body) {
    ApiLightsStatus status;
    gateway_lights_switch(body->on, &status);
    return api_switch_lights_ok(req, &status);
}

esp_err_t api_switch_building(httpd_req_t *const req, const uint16_t building, const ApiLightsSwitch *const body) {
    ApiLightsStatus status;
    if (!gateway_lights_switch_house(building, body->on, &status)) {
        return api_reply_not_found(req, API_LIGHTS_NO_HOUSE);
    }
    return api_switch_building_ok(req, &status);
}

typedef LightsHouseResult (*ApiLightsHouseAction)(uint16_t building, ApiLightsStatus *out);
typedef esp_err_t (*ApiLightsHouseReply)(httpd_req_t *req, const ApiLightsStatus *body);

static esp_err_t api_lights_house(
    httpd_req_t *const req,
    const uint16_t building,
    const ApiLightsHouseAction action,
    const ApiLightsHouseReply reply
) {
    ApiLightsStatus *const status = perf_malloc(PERF_TAG_LIGHTS, sizeof(ApiLightsStatus));
    if (!status) return api_reply_no_memory(req);
    const LightsHouseResult result = action(building, status);
    esp_err_t sent;
    if (result == LIGHTS_HOUSE_MISSING) {
        sent = api_reply_not_found(req, API_LIGHTS_NO_HOUSE);
    } else if (result == LIGHTS_HOUSE_NOT_CONNECTED) {
        sent = api_reply_conflict(req, API_LIGHTS_NOT_CONNECTED);
    } else {
        sent = reply(req, status);
    }
    perf_free(status);
    return sent;
}

esp_err_t api_find_building(httpd_req_t *const req, const uint16_t building) {
    return api_lights_house(req, building, gateway_lights_find, api_find_building_accepted);
}

esp_err_t api_start_house_party(httpd_req_t *const req, const uint16_t building) {
    return api_lights_house(req, building, gateway_lights_party, api_start_house_party_accepted);
}

static bool api_lights_next_effect(void *const context, ApiLightsEffect *const out) {
    ApiLightsEffectWalk *const walk = context;
    return lights_effects_next(walk->effects, &walk->cursor, out);
}

esp_err_t api_list_lights_effects(httpd_req_t *const req) {
    LightsEffects *const effects = gateway_lights_effects();
    if (!effects) return api_reply_no_memory(req);
    ApiLightsEffectWalk walk = {.effects = effects, .cursor = {.offset = 0, .id = 0}};
    const ApiLightsEffectList list = {.context = &walk, .next = api_lights_next_effect};
    const esp_err_t result = api_list_lights_effects_ok(req, &list);
    perf_free(effects);
    return result;
}

typedef struct ApiLightsFound {
    ApiLightsController controllers[LIGHTS_DISCOVER_LIMIT];
    size_t count;
    size_t next;
} ApiLightsFound;

static bool api_lights_next_controller(void *const context, ApiLightsController *const out) {
    ApiLightsFound *const found = context;
    if (found->next >= found->count) return false;
    *out = found->controllers[found->next++];
    return true;
}

esp_err_t api_discover_lights(httpd_req_t *const req) {
    ApiLightsFound *const found = perf_calloc(PERF_TAG_LIGHTS, 1, sizeof(ApiLightsFound));
    if (!found) return api_reply_no_memory(req);
    found->count = lights_discover(found->controllers, LIGHTS_DISCOVER_LIMIT);
    const ApiLightsControllerList list = {.context = found, .next = api_lights_next_controller};
    const esp_err_t result = api_discover_lights_ok(req, &list);
    perf_free(found);
    return result;
}

typedef esp_err_t (*ApiLightsSettingsReply)(httpd_req_t *req, const ApiLightsSettings *body);

static esp_err_t api_lights_settings_reply(httpd_req_t *const req, const ApiLightsSettingsReply reply) {
    ApiLightsSettings *const settings = perf_malloc(PERF_TAG_LIGHTS, sizeof(ApiLightsSettings));
    if (!settings) return api_reply_no_memory(req);
    gateway_lights_settings(settings);
    const esp_err_t result = reply(req, settings);
    perf_free(settings);
    return result;
}

esp_err_t api_get_lights_settings(httpd_req_t *const req) {
    return api_lights_settings_reply(req, api_get_lights_settings_ok);
}

esp_err_t api_set_lights_settings(httpd_req_t *const req, const ApiLightsConfig *const body) {
    const char *const problem = gateway_lights_problem(body);
    if (problem) return api_reply_bad_request(req, problem);
    if (gateway_lights_configure(body) != ESP_OK) return api_reply_internal(req, "The lights settings can't be saved");
    return api_lights_settings_reply(req, api_set_lights_settings_ok);
}
