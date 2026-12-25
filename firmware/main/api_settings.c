/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_settings.h"

#include "api_reply.h"

typedef struct ApiSettingsSend {
    httpd_req_t *req;
    ApiSettingsReply reply;
    esp_err_t result;
} ApiSettingsSend;

static void api_settings_send(void *const context, const void *const reply) {
    ApiSettingsSend *const send = context;
    send->result = send->reply(send->req, reply);
}

esp_err_t api_settings_get(httpd_req_t *const req, SettingsResource *const resource, const ApiSettingsReply reply) {
    ApiSettingsSend send = {.req = req, .reply = reply, .result = ESP_OK};
    settings_read(resource, api_settings_send, &send);
    return send.result;
}

esp_err_t api_settings_put(
    httpd_req_t *const req,
    SettingsResource *const resource,
    const void *const config,
    const ApiSettingsReply reply,
    const char *const unwritten
) {
    const char *problem = NULL;
    const SettingsResult result = settings_configure(resource, config, &problem);
    if (result == SETTINGS_REFUSED) return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, problem);
    if (result == SETTINGS_NOT_WRITTEN) return api_reply_error(req, API_ERROR_CODE_INTERNAL, unwritten);
    return api_settings_get(req, resource, reply);
}
