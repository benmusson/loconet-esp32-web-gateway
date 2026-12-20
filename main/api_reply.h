/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_REPLY_H
#define API_REPLY_H

#include "control.h"
#include "esp_http_server.h"

#define API_BODY_MAX_SIZE 512

#define API_OK "200 OK"
#define API_ACCEPTED "202 Accepted"

esp_err_t api_reply_bad_request(httpd_req_t *req, const char *message);

esp_err_t api_reply_not_found(httpd_req_t *req, const char *message);

/** @brief Reply with the error for a failed control operation. */
esp_err_t api_reply_control_error(httpd_req_t *req, ControlResult result);

/** @brief The integer path parameter, within @p minimum and @p maximum. */
bool api_path_integer(const httpd_req_t *req, long minimum, long maximum, long *out);

#endif
