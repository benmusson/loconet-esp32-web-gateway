#pragma once

#include "cJSON.h"
#include "esp_http_server.h"

/*
 * Remote maintenance, so the gateway can be looked after without a serial cable:
 *   POST   /api/system/ota        upload a new app image (.bin) as the request body
 *   POST   /api/system/reboot
 *   GET    /api/system/log        recent console output (text)
 *   GET    /api/system/coredump   last crash dump (binary, ELF core) if any
 *   DELETE /api/system/coredump
 *
 * A newly flashed image starts "pending verify": it is marked valid once Wi-Fi has been
 * connected for a while, and rolled back to the previous image if it crashes or can't
 * get on the network in time.
 */

/* Start capturing log output into the in-memory ring. Call first thing in app_main. */
void system_log_capture_start(void);

/* Start the OTA health check (marks the running image valid or rolls back). */
void system_health_start(void);

esp_err_t system_api_register(httpd_handle_t server);

/* Firmware/partition/reset details for /api/status. */
void system_add_status(cJSON *system_obj);
