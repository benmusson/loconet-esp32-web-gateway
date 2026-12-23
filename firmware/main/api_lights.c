/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_reply.h"
#include "api_routes.h"
#include "api_settings.h"
#include "gateway_lights.h"
#include "lights_discover.h"
#include "lights_settings.h"
#include "web_server.h"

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
        return api_reply_error(req, API_ERROR_CODE_NOT_FOUND, API_LIGHTS_NO_HOUSE);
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
    ApiLightsStatus status;
    const LightsHouseResult result = action(building, &status);
    if (result == LIGHTS_HOUSE_MISSING) return api_reply_error(req, API_ERROR_CODE_NOT_FOUND, API_LIGHTS_NO_HOUSE);
    if (result == LIGHTS_HOUSE_NOT_CONNECTED) {
        return api_reply_error(req, API_ERROR_CODE_CONFLICT, API_LIGHTS_NOT_CONNECTED);
    }
    return reply(req, &status);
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
    LightsEffects *const effects = web_server_scratch(sizeof(LightsEffects));
    if (!effects) return api_reply_no_memory(req);
    gateway_lights_effects(effects);
    ApiLightsEffectWalk walk = {.effects = effects, .cursor = {.offset = 0, .id = 0}};
    const ApiLightsEffectList list = {.context = &walk, .next = api_lights_next_effect};
    return api_list_lights_effects_ok(req, &list);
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
    ApiLightsFound *const found = web_server_scratch(sizeof(ApiLightsFound));
    if (!found) return api_reply_no_memory(req);
    found->count = lights_discover(found->controllers, LIGHTS_DISCOVER_LIMIT);
    found->next = 0;
    const ApiLightsControllerList list = {.context = found, .next = api_lights_next_controller};
    return api_discover_lights_ok(req, &list);
}

static esp_err_t api_lights_settings_got(httpd_req_t *const req, const void *const reply) {
    return api_get_lights_settings_ok(req, reply);
}

static esp_err_t api_lights_settings_set(httpd_req_t *const req, const void *const reply) {
    return api_set_lights_settings_ok(req, reply);
}

esp_err_t api_get_lights_settings(httpd_req_t *const req) {
    return api_settings_get(req, &lights_settings, api_lights_settings_got);
}

esp_err_t api_set_lights_settings(httpd_req_t *const req, const ApiLightsConfig *const body) {
    return api_settings_put(req, &lights_settings, body, api_lights_settings_set, "The lights settings can't be saved");
}
