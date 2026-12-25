/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_reply.h"

typedef struct ApiReplyControl {
    ApiErrorCode code;
    const char *message;
} ApiReplyControl;

static const ApiReplyControl api_control_errors[] = {
    [CONTROL_BAD_REQUEST] = {API_ERROR_CODE_BAD_REQUEST, "A value is out of range"},
    [CONTROL_NOT_FOUND] = {API_ERROR_CODE_NOT_FOUND, "No such throttle"},
    [CONTROL_CONFLICT] = {API_ERROR_CODE_CONFLICT, "Not possible in the current state"},
    [CONTROL_QUEUE_FULL] = {API_ERROR_CODE_QUEUE_FULL, "The LocoNet send queue is full; try again"},
    [CONTROL_THROTTLES_FULL] = {API_ERROR_CODE_THROTTLES_FULL, "Every throttle is in use; release one"},
    [CONTROL_INTERNAL] = {API_ERROR_CODE_INTERNAL, "LocoNet isn't running"},
};

esp_err_t api_reply_no_memory(httpd_req_t *const req) {
    return api_reply_error(req, API_ERROR_CODE_INTERNAL, "Out of memory");
}

esp_err_t api_reply_control_error(httpd_req_t *const req, const ControlResult result) {
    const ApiReplyControl *const error = &api_control_errors[result];
    return api_reply_error(req, error->code, error->message);
}
