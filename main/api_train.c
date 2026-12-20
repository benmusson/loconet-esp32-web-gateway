/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_reply.h"
#include "api_routes.h"
#include "control.h"
#include "gateway.h"
#include "json_train.h"
#include "web_server.h"

#define API_TRAIN_SETTINGS_MAX_SIZE 4096

typedef ControlResult (*ApiTrainCommand)(Train *out);

static esp_err_t api_send_train(httpd_req_t *const req, const char *const status, const Train *const train) {
    return web_server_send_json(req, status, json_train_status(train, gateway_now_ms()));
}

esp_err_t api_get_train(httpd_req_t *const req) {
    const GatewayState *const state = gateway_lock();
    cJSON *const body = json_train_status(&state->train, gateway_now_ms());
    gateway_unlock();
    return web_server_send_json(req, API_OK, body);
}

esp_err_t api_drive_train(httpd_req_t *const req) {
    cJSON *const body = web_server_read_json(req, API_BODY_MAX_SIZE);
    TrainDriveRequest request;
    const bool parsed = json_parse_train_drive(body, &request);
    cJSON_Delete(body);
    if (!parsed) return api_reply_bad_request(req, "Expected speed 0 to 126, forward or reverse, or functions");
    Train train;
    const ControlResult result = control_drive_train(&request, &train);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    return api_send_train(req, API_ACCEPTED, &train);
}

static esp_err_t api_train_command(httpd_req_t *const req, const ApiTrainCommand command) {
    Train train;
    const ControlResult result = command(&train);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    return api_send_train(req, API_ACCEPTED, &train);
}

esp_err_t api_start_train(httpd_req_t *const req) {
    return api_train_command(req, control_start_train);
}

esp_err_t api_finish_train(httpd_req_t *const req) {
    return api_train_command(req, control_finish_train);
}

esp_err_t api_stop_train(httpd_req_t *const req) {
    return api_train_command(req, control_stop_train);
}

static esp_err_t api_send_train_settings(httpd_req_t *const req) {
    const GatewayState *const state = gateway_lock();
    cJSON *const body = json_train_settings(state->train_saved, &state->train.config);
    gateway_unlock();
    return web_server_send_json(req, API_OK, body);
}

esp_err_t api_get_train_settings(httpd_req_t *const req) {
    return api_send_train_settings(req);
}

esp_err_t api_set_train_settings(httpd_req_t *const req) {
    cJSON *const body = web_server_read_json(req, API_TRAIN_SETTINGS_MAX_SIZE);
    TrainConfig config;
    const bool parsed = json_parse_train_config(body, &config);
    cJSON_Delete(body);
    if (!parsed) {
        return api_reply_bad_request(
            req,
            "The settings have a missing or out-of-range value, or two zones share a sensor"
        );
    }
    const ControlResult result = control_configure_train(&config);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    return api_send_train_settings(req);
}
