/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_VILLAGE_H
#define GATEWAY_VILLAGE_H

#include "esp_err.h"
#include "esp_http_server.h"
#include "village.h"

/** @brief Load the saved layout, then start the lights with its lit buildings. */
esp_err_t gateway_village_start(void);

/** @brief A reply that sends the village's settings. */
typedef esp_err_t (*GatewayVillageReply)(httpd_req_t *req, const ApiVillageSettings *settings);

/** @brief Send the village's settings with @p reply as they stand, encoded straight from where they are kept. */
esp_err_t gateway_village_reply(httpd_req_t *req, GatewayVillageReply reply);

/** @brief What is wrong with @p config, its lights checked against the lights board while it is connected, or NULL. */
const char *gateway_village_problem(const VillageConfig *config);

/** @brief Save and use a new layout, and give the lights its lit buildings. */
esp_err_t gateway_village_configure(const VillageConfig *config);

#endif
