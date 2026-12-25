/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file ota_update.h
 * @brief Firmware updates over HTTP with rollback. An uploaded image is checked against the running
 *        project before anything is written, and a new image has to prove itself healthy or the
 *        bootloader goes back to the previous one.
 */

#ifndef OTA_UPDATE_H
#define OTA_UPDATE_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "esp_http_server.h"

/** @brief The stack of the task that waits for new firmware to prove healthy. */
#define OTA_UPDATE_HEALTH_STACK_SIZE 3072

/** @brief The name of that task. */
#define OTA_UPDATE_HEALTH_TASK_NAME "ota_health"

#ifdef __cplusplus
extern "C" {
#endif

#define OTA_UPDATE_PARTITION_NAME_SIZE 17

typedef enum OtaUpdateResult {
    OTA_UPDATE_OK = 0,
    OTA_UPDATE_NO_PARTITION,
    OTA_UPDATE_BAD_SIZE,
    OTA_UPDATE_INTERRUPTED,
    OTA_UPDATE_NOT_AN_IMAGE,
    OTA_UPDATE_OTHER_PROJECT,
    OTA_UPDATE_WRITE_FAILED,
    OTA_UPDATE_VERIFY_FAILED,
} OtaUpdateResult;

typedef struct OtaUpdateWritten {
    size_t bytes;
    char partition[OTA_UPDATE_PARTITION_NAME_SIZE];
} OtaUpdateWritten;

#define OTA_UPDATE_CHUNK_SIZE 4096

/**
 * @brief Write the app image in the request body to the next OTA partition and boot from it next, read through
 *        @p chunk, OTA_UPDATE_CHUNK_SIZE bytes the caller owns. The caller restarts the device.
 */
OtaUpdateResult ota_update_receive(httpd_req_t *req, uint8_t *chunk, OtaUpdateWritten *out);

/** @brief A sentence describing @p result, for an error reply. */
const char *ota_update_result_message(OtaUpdateResult result);

/**
 * @brief When the running image is new, check @p healthy every second. Once it has been true for
 *        @p healthy_for_ms the image is kept; if that hasn't happened by @p deadline_ms after boot, the
 *        device rolls back and restarts. Does nothing for an image already kept.
 */
void ota_update_confirm_when_healthy(bool (*healthy)(void), uint32_t healthy_for_ms, uint32_t deadline_ms);

/** @brief The running image's state: "new", "pending_verify", "valid", "invalid", "aborted" or "undefined". */
const char *ota_update_state(void);

/** @brief The running partition's label, such as "ota_0". */
const char *ota_update_partition(void);

#ifdef __cplusplus
}
#endif

#endif
