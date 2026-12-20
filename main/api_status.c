/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_reply.h"
#include "api_routes.h"
#include "events.h"
#include "json_status.h"
#include "status.h"
#include "web_server.h"

esp_err_t api_get_status(httpd_req_t *const req) {
    Status status;
    status_read(&status, events_clients());
    return web_server_send_json(req, API_OK, json_status(&status));
}
