/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_routes.h"
#include "events.h"
#include "status.h"

esp_err_t api_get_status(httpd_req_t *const req) {
    Status status;
    status_read(&status, events_clients());
    return api_get_status_ok(req, &status);
}
