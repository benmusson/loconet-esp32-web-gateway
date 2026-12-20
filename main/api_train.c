/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_train.h"
#include "api_reply.h"
#include "api_routes.h"
#include "control.h"
#include "gateway.h"

typedef ControlResult (*ApiTrainCommand)(Train *out);

static void api_train_status(const Train *const train, ApiTrainStatus *const out) {
    api_map_train_status(train, gateway_now_ms(), out);
}

esp_err_t api_get_train(httpd_req_t *const req) {
    ApiTrainStatus reply;
    api_train_status(&gateway_lock()->train, &reply);
    gateway_unlock();
    return api_get_train_ok(req, &reply);
}

esp_err_t api_drive_train(httpd_req_t *const req, const ApiTrainDrive *const body) {
    const TrainDriveRequest request = api_map_train_drive(body);
    Train train;
    const ControlResult result = control_drive_train(&request, &train);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    ApiTrainStatus reply;
    api_train_status(&train, &reply);
    return api_drive_train_accepted(req, &reply);
}

static ControlResult api_train_command(const ApiTrainCommand command, ApiTrainStatus *const out) {
    Train train;
    const ControlResult result = command(&train);
    if (result == CONTROL_OK) api_train_status(&train, out);
    return result;
}

esp_err_t api_start_train(httpd_req_t *const req) {
    ApiTrainStatus reply;
    const ControlResult result = api_train_command(control_start_train, &reply);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    return api_start_train_accepted(req, &reply);
}

esp_err_t api_finish_train(httpd_req_t *const req) {
    ApiTrainStatus reply;
    const ControlResult result = api_train_command(control_finish_train, &reply);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    return api_finish_train_accepted(req, &reply);
}

esp_err_t api_stop_train(httpd_req_t *const req) {
    ApiTrainStatus reply;
    const ControlResult result = api_train_command(control_stop_train, &reply);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    return api_stop_train_accepted(req, &reply);
}

static void api_train_settings(ApiTrainSettings *const out) {
    const GatewayState *const state = gateway_lock();
    out->saved = state->train_saved;
    api_map_train_config(&state->train.config, &out->config);
    gateway_unlock();
}

esp_err_t api_get_train_settings(httpd_req_t *const req) {
    ApiTrainSettings reply;
    api_train_settings(&reply);
    return api_get_train_settings_ok(req, &reply);
}

esp_err_t api_set_train_settings(httpd_req_t *const req, const ApiTrainConfig *const body) {
    TrainConfig config;
    api_map_train_config_from_wire(body, &config);
    if (!train_config_valid(&config)) {
        return api_reply_bad_request(req, "Two zones share a sensor, or dwell_min_s is more than dwell_max_s");
    }
    const ControlResult result = control_configure_train(&config);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    ApiTrainSettings reply;
    api_train_settings(&reply);
    return api_set_train_settings_ok(req, &reply);
}
