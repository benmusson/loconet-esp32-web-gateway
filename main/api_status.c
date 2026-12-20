/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_status.h"
#include "api_routes.h"
#include "events.h"

esp_err_t api_get_status(httpd_req_t *const req) {
    Status status;
    status_read(&status, events_clients());
    ApiStatus reply;
    api_map_status(&status, &reply);
    return api_get_status_ok(req, &reply);
}
