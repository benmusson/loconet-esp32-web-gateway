/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "web_server.h"

esp_err_t web_server_send_no_content(httpd_req_t *const req) {
    httpd_resp_set_status(req, "204 No Content");
    return httpd_resp_send(req, NULL, 0);
}
