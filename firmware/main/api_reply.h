/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_REPLY_H
#define API_REPLY_H

#include "api_routes.h"
#include "control.h"

esp_err_t api_reply_no_memory(httpd_req_t *req);

/** @brief Reply with the error for a failed control operation. */
esp_err_t api_reply_control_error(httpd_req_t *req, ControlResult result);

#endif
