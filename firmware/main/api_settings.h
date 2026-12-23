/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_SETTINGS_H
#define API_SETTINGS_H

#include "esp_http_server.h"
#include "settings.h"

/** @brief Send a settings reply, {saved, config}, such as api_get_train_settings_ok() takes. */
typedef esp_err_t (*ApiSettingsReply)(httpd_req_t *req, const void *reply);

/** @brief Answer a GET with the settings in use, sent as they are under the settings' lock. */
esp_err_t api_settings_get(httpd_req_t *req, SettingsResource *resource, ApiSettingsReply reply);

/**
 * @brief Answer a PUT: 400 with what stops @p config being used, 500 with @p unwritten when it can't be saved, or the
 *        saved settings in use.
 */
esp_err_t api_settings_put(
    httpd_req_t *req,
    SettingsResource *resource,
    const void *config,
    ApiSettingsReply reply,
    const char *unwritten
);

#endif
