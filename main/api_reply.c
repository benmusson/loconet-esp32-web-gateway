/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_reply.h"

#include "web_server.h"

typedef struct ApiError {
    const char *status;
    const char *code;
    const char *message;
} ApiError;

static const ApiError api_control_errors[] = {
    [CONTROL_BAD_REQUEST] = {"400 Bad Request", "bad_request", "A value is out of range"},
    [CONTROL_NOT_FOUND] = {"404 Not Found", "not_found", "No such throttle"},
    [CONTROL_CONFLICT] = {"409 Conflict", "conflict", "Not possible in the current state"},
    [CONTROL_QUEUE_FULL] = {"503 Service Unavailable", "queue_full", "The LocoNet send queue is full; try again"},
    [CONTROL_THROTTLES_FULL] = {"503 Service Unavailable", "throttles_full", "Every throttle is in use; release one"},
    [CONTROL_INTERNAL] = {"500 Internal Server Error", "internal", "LocoNet isn't running"},
};

esp_err_t api_reply_bad_request(httpd_req_t *const req, const char *const message) {
    return web_server_send_error(req, "400 Bad Request", "bad_request", message);
}

esp_err_t api_reply_not_found(httpd_req_t *const req, const char *const message) {
    return web_server_send_error(req, "404 Not Found", "not_found", message);
}

esp_err_t api_reply_control_error(httpd_req_t *const req, const ControlResult result) {
    const ApiError *const error = &api_control_errors[result];
    return web_server_send_error(req, error->status, error->code, error->message);
}

bool api_path_integer(const httpd_req_t *const req, const long minimum, const long maximum, long *const out) {
    long value;
    if (!web_server_path_integer(req, &value) || value < minimum || value > maximum) {
        return false;
    }
    *out = value;
    return true;
}
