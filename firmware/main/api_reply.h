/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_REPLY_H
#define API_REPLY_H

#include "control.h"
#include "esp_http_server.h"

esp_err_t api_reply_bad_request(httpd_req_t *req, const char *message);

esp_err_t api_reply_not_found(httpd_req_t *req, const char *message);

esp_err_t api_reply_conflict(httpd_req_t *req, const char *message);

esp_err_t api_reply_internal(httpd_req_t *req, const char *message);

esp_err_t api_reply_no_memory(httpd_req_t *req);

/** @brief Reply with the error for a failed control operation. */
esp_err_t api_reply_control_error(httpd_req_t *req, ControlResult result);

#endif
