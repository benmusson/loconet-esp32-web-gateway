/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Generated from packages/api/src by npm run generate. Do not edit. */
/* Input sha256: d8acb607d1750248b115875ba3c5712d5dd9fb4bc854545c5fe1ddab28b33e04 */

#ifndef API_ROUTES_H
#define API_ROUTES_H

#include <stddef.h>
#include <stdint.h>

#include "api_types.h"
#include "esp_http_server.h"

/** @brief Reply with the error body: @p code, the HTTP status the API gives it, and @p message. */
esp_err_t api_reply_error(httpd_req_t *req, ApiErrorCode code, const char *message);

/** @brief GET /api/status: Gateway status. */
esp_err_t api_get_status(httpd_req_t *req);
esp_err_t api_get_status_ok(httpd_req_t *req, const ApiStatus *body);

/** @brief GET /api/power: Track power. */
esp_err_t api_get_power(httpd_req_t *req);
esp_err_t api_get_power_ok(httpd_req_t *req, const ApiPower *body);

/** @brief PUT /api/power: Switch track power on or off, or stop every loco. */
esp_err_t api_set_power(httpd_req_t *req, const ApiSetPowerBody *body);
esp_err_t api_set_power_accepted(httpd_req_t *req, const ApiPower *body);

/** @brief GET /api/slots: Command station slots seen on the bus. */
esp_err_t api_list_slots(httpd_req_t *req);
esp_err_t api_list_slots_ok(httpd_req_t *req, const ApiSlotList *body);

/** @brief POST /api/slots/scan: Ask the command station for every loco slot. */
esp_err_t api_scan_slots(httpd_req_t *req);
esp_err_t api_scan_slots_accepted(httpd_req_t *req, const ApiScanSlotsResponse *body);

/** @brief GET /api/slots/{slot}: One slot. */
esp_err_t api_get_slot(httpd_req_t *req, uint8_t slot);
esp_err_t api_get_slot_ok(httpd_req_t *req, const ApiSlot *body);

/** @brief GET /api/switches: Switches seen on the bus. */
esp_err_t api_list_switches(httpd_req_t *req);
esp_err_t api_list_switches_ok(httpd_req_t *req, const ApiSwitchList *body);

/** @brief GET /api/switches/{address}: One switch. */
esp_err_t api_get_switch(httpd_req_t *req, uint16_t address);
esp_err_t api_get_switch_ok(httpd_req_t *req, const ApiSwitch *body);

/** @brief PUT /api/switches/{address}: Set a switch. */
esp_err_t api_set_switch(httpd_req_t *req, uint16_t address, const ApiSetSwitchBody *body);
esp_err_t api_set_switch_accepted(httpd_req_t *req, const ApiSetSwitchResponse *body);

/** @brief GET /api/sensors: Sensor inputs seen on the bus (OPC_INPUT_REP). */
esp_err_t api_list_sensors(httpd_req_t *req);
esp_err_t api_list_sensors_ok(httpd_req_t *req, const ApiSensorList *body);

/** @brief GET /api/throttles: Throttles the gateway holds. */
esp_err_t api_list_throttles(httpd_req_t *req);
esp_err_t api_list_throttles_ok(httpd_req_t *req, const ApiThrottleList *body);

/** @brief POST /api/throttles: Acquire a loco. */
esp_err_t api_acquire_throttle(httpd_req_t *req, const ApiAcquireThrottleBody *body);
esp_err_t api_acquire_throttle_ok(httpd_req_t *req, const ApiThrottle *body);
esp_err_t api_acquire_throttle_accepted(httpd_req_t *req, const ApiThrottle *body);

/** @brief GET /api/throttles/{address}: One throttle. */
esp_err_t api_get_throttle(httpd_req_t *req, uint16_t address);
esp_err_t api_get_throttle_ok(httpd_req_t *req, const ApiThrottle *body);

/** @brief PATCH /api/throttles/{address}: Drive a loco. */
esp_err_t api_drive_throttle(httpd_req_t *req, uint16_t address, const ApiDriveThrottleBody *body);
esp_err_t api_drive_throttle_accepted(httpd_req_t *req, const ApiThrottle *body);

/** @brief DELETE /api/throttles/{address}: Release a loco. */
esp_err_t api_release_throttle(httpd_req_t *req, uint16_t address);
esp_err_t api_release_throttle_no_content(httpd_req_t *req);

/** @brief GET /api/train: The train: where it is and what it is doing. */
esp_err_t api_get_train(httpd_req_t *req);
esp_err_t api_get_train_ok(httpd_req_t *req, const ApiTrainStatus *body);

/** @brief PATCH /api/train: Drive the train by hand. */
esp_err_t api_drive_train(httpd_req_t *req, const ApiTrainDrive *body);
esp_err_t api_drive_train_accepted(httpd_req_t *req, const ApiTrainStatus *body);

/** @brief POST /api/train/start: Start the timetable. */
esp_err_t api_start_train(httpd_req_t *req);
esp_err_t api_start_train_accepted(httpd_req_t *req, const ApiTrainStatus *body);

/** @brief POST /api/train/finish: Finish at the next station. */
esp_err_t api_finish_train(httpd_req_t *req);
esp_err_t api_finish_train_accepted(httpd_req_t *req, const ApiTrainStatus *body);

/** @brief POST /api/train/stop: Stop the train now. */
esp_err_t api_stop_train(httpd_req_t *req);
esp_err_t api_stop_train_accepted(httpd_req_t *req, const ApiTrainStatus *body);

/** @brief GET /api/train/learn: Learning the track: how far it has got and what it recorded. */
esp_err_t api_get_train_learn(httpd_req_t *req);
esp_err_t api_get_train_learn_ok(httpd_req_t *req, const ApiTrainLearn *body);

/** @brief POST /api/train/learn: Learn the track. */
esp_err_t api_learn_train(httpd_req_t *req);
esp_err_t api_learn_train_accepted(httpd_req_t *req, const ApiTrainLearn *body);

/** @brief GET /api/train/settings: The train, its zones, timetable and schedule. */
esp_err_t api_get_train_settings(httpd_req_t *req);
esp_err_t api_get_train_settings_ok(httpd_req_t *req, const ApiTrainSettings *body);

/** @brief PUT /api/train/settings: Save the train, its zones, timetable and schedule. */
esp_err_t api_set_train_settings(httpd_req_t *req, const ApiTrainConfig *body);
esp_err_t api_set_train_settings_ok(httpd_req_t *req, const ApiTrainSettings *body);

/** @brief GET /api/lights: The village lights: the switch, each house and the board. */
esp_err_t api_get_lights(httpd_req_t *req);
esp_err_t api_get_lights_ok(httpd_req_t *req, const ApiLightsStatus *body);

/** @brief PUT /api/lights: Switch the whole village on or off. */
esp_err_t api_switch_lights(httpd_req_t *req, const ApiLightsSwitch *body);
esp_err_t api_switch_lights_ok(httpd_req_t *req, const ApiLightsStatus *body);

/** @brief PUT /api/lights/buildings/{building}: Switch one building’s lights on or off. */
esp_err_t api_switch_building(httpd_req_t *req, uint16_t building, const ApiLightsSwitch *body);
esp_err_t api_switch_building_ok(httpd_req_t *req, const ApiLightsStatus *body);

/** @brief POST /api/lights/find/{building}: Flash one building’s lights for 3 s. */
esp_err_t api_find_building(httpd_req_t *req, uint16_t building);
esp_err_t api_find_building_accepted(httpd_req_t *req, const ApiLightsStatus *body);

/** @brief POST /api/lights/party/{building}: Start a house party in one building. */
esp_err_t api_start_house_party(httpd_req_t *req, uint16_t building);
esp_err_t api_start_house_party_accepted(httpd_req_t *req, const ApiLightsStatus *body);

/** @brief GET /api/lights/effects: The effects the board has, by name. */
esp_err_t api_list_lights_effects(httpd_req_t *req);
esp_err_t api_list_lights_effects_ok(httpd_req_t *req, const ApiLightsEffectList *body);

/** @brief GET /api/lights/discover: The WLED controllers on the network. */
esp_err_t api_discover_lights(httpd_req_t *req);
esp_err_t api_discover_lights_ok(httpd_req_t *req, const ApiLightsControllerList *body);

/** @brief GET /api/lights/settings: The lights board, the village’s location and the moments. */
esp_err_t api_get_lights_settings(httpd_req_t *req);
esp_err_t api_get_lights_settings_ok(httpd_req_t *req, const ApiLightsSettings *body);

/** @brief PUT /api/lights/settings: Save the lights board, the village’s location and the moments. */
esp_err_t api_set_lights_settings(httpd_req_t *req, const ApiLightsConfig *body);
esp_err_t api_set_lights_settings_ok(httpd_req_t *req, const ApiLightsSettings *body);

/** @brief GET /api/village: The village layout: where each building stands and which have lights. */
esp_err_t api_get_village(httpd_req_t *req);
esp_err_t api_get_village_ok(httpd_req_t *req, const ApiVillageSettings *body);

/** @brief PUT /api/village: Save the village layout. */
esp_err_t api_set_village(httpd_req_t *req, const ApiVillageConfig *body);
esp_err_t api_set_village_ok(httpd_req_t *req, const ApiVillageSettings *body);

/** @brief GET /api/events: WebSocket: live state and bus traffic. */
esp_err_t api_events(httpd_req_t *req);

/** @brief GET /api/system/network: Saved network settings. */
esp_err_t api_get_network(httpd_req_t *req);
esp_err_t api_get_network_ok(httpd_req_t *req, const ApiNetworkSettings *body);

/** @brief PUT /api/system/network: Change network settings and restart. */
esp_err_t api_set_network(httpd_req_t *req, const ApiSetNetworkBody *body);
esp_err_t api_set_network_accepted(httpd_req_t *req);

/** @brief GET /api/system/time: The clock and how it is set. */
esp_err_t api_get_time(httpd_req_t *req);
esp_err_t api_get_time_ok(httpd_req_t *req, const ApiGatewayClock *body);

/** @brief POST /api/system/time: Set the clock by hand. */
esp_err_t api_set_time(httpd_req_t *req, const ApiClockSet *body);
esp_err_t api_set_time_ok(httpd_req_t *req, const ApiGatewayClock *body);

/** @brief PUT /api/system/time/settings: Change how the clock is set. */
esp_err_t api_set_time_settings(httpd_req_t *req, const ApiTimeSettings *body);
esp_err_t api_set_time_settings_ok(httpd_req_t *req, const ApiGatewayClock *body);

/** @brief POST /api/system/firmware: Install new firmware. */
esp_err_t api_install_firmware(httpd_req_t *req);
esp_err_t api_install_firmware_accepted(httpd_req_t *req, const ApiInstallFirmwareResponse *body);

/** @brief POST /api/system/restart: Restart the gateway. */
esp_err_t api_restart(httpd_req_t *req);
esp_err_t api_restart_accepted(httpd_req_t *req);

/** @brief GET /api/system/performance: Where memory and time go. */
esp_err_t api_get_performance(httpd_req_t *req);
esp_err_t api_get_performance_ok(httpd_req_t *req, const ApiPerformance *body);

/** @brief GET /api/system/log: Recent log output. */
esp_err_t api_get_log(httpd_req_t *req);

/** @brief GET /api/system/crash-dump: Download the last crash dump. */
esp_err_t api_get_crash_dump(httpd_req_t *req);

/** @brief DELETE /api/system/crash-dump: Delete the crash dump. */
esp_err_t api_delete_crash_dump(httpd_req_t *req);
esp_err_t api_delete_crash_dump_no_content(httpd_req_t *req);

/** @brief How many routes api_routes holds, each one URI handler of the server. */
#define API_ROUTE_COUNT 47

extern const httpd_uri_t api_routes[];
extern const size_t api_routes_count;

#endif
