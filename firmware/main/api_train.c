/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_train.h"
#include "api_reply.h"
#include "api_settings.h"
#include "api_routes.h"
#include "control.h"
#include "device.h"
#include "gateway.h"
#include "train_settings.h"

typedef void (*ApiTrainCommand)(Train *out);

typedef esp_err_t (*ApiTrainReply)(httpd_req_t *req, const ApiTrainStatus *body);

static esp_err_t api_train_reply(httpd_req_t *const req, const Train *const train, const ApiTrainReply reply) {
    ApiTrainStatus status;
    api_map_train_status(train, device_uptime_ms(), &status);
    return reply(req, &status);
}

static esp_err_t api_train_command(httpd_req_t *const req, const ApiTrainCommand command, const ApiTrainReply reply) {
    Train train;
    command(&train);
    return api_train_reply(req, &train, reply);
}

esp_err_t api_get_train(httpd_req_t *const req) {
    const Train train = gateway_lock()->train;
    gateway_unlock();
    return api_train_reply(req, &train, api_get_train_ok);
}

esp_err_t api_drive_train(httpd_req_t *const req, const ApiTrainDrive *const body) {
    const TrainDriveRequest request = api_map_train_drive(body);
    Train train;
    control_drive_train(&request, &train);
    return api_train_reply(req, &train, api_drive_train_accepted);
}

esp_err_t api_start_train(httpd_req_t *const req) {
    return api_train_command(req, control_start_train, api_start_train_accepted);
}

esp_err_t api_finish_train(httpd_req_t *const req) {
    return api_train_command(req, control_finish_train, api_finish_train_accepted);
}

esp_err_t api_stop_train(httpd_req_t *const req) {
    return api_train_command(req, control_stop_train, api_stop_train_accepted);
}

esp_err_t api_get_train_learn(httpd_req_t *const req) {
    TrainLearn learn;
    control_train_learn(&learn);
    ApiTrainLearn reply;
    api_map_train_learn(&learn, &reply);
    return api_get_train_learn_ok(req, &reply);
}

esp_err_t api_learn_train(httpd_req_t *const req) {
    TrainLearn learn;
    control_learn_train(&learn);
    ApiTrainLearn reply;
    api_map_train_learn(&learn, &reply);
    return api_learn_train_accepted(req, &reply);
}

static esp_err_t api_train_settings_got(httpd_req_t *const req, const void *const reply) {
    return api_get_train_settings_ok(req, reply);
}

static esp_err_t api_train_settings_set(httpd_req_t *const req, const void *const reply) {
    return api_set_train_settings_ok(req, reply);
}

esp_err_t api_get_train_settings(httpd_req_t *const req) {
    return api_settings_get(req, &train_settings, api_train_settings_got);
}

esp_err_t api_set_train_settings(httpd_req_t *const req, const TrainConfig *const body) {
    return api_settings_put(req, &train_settings, body, api_train_settings_set, "The train settings can't be saved");
}
