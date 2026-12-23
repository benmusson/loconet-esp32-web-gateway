/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file crash_dump.h
 * @brief Read and erase the core dump that ESP-IDF writes to flash when the device crashes.
 */

#ifndef CRASH_DUMP_H
#define CRASH_DUMP_H

#include <stdbool.h>
#include <stdint.h>

#include "esp_err.h"
#include "esp_http_server.h"

#ifdef __cplusplus
extern "C" {
#endif

bool crash_dump_present(void);

#define CRASH_DUMP_CHUNK_SIZE 4096

/**
 * @brief Send the core dump as an ELF download, read through @p chunk, CRASH_DUMP_CHUNK_SIZE bytes the caller owns.
 *        ESP_ERR_NOT_FOUND when there is none.
 */
esp_err_t crash_dump_send(httpd_req_t *req, uint8_t *chunk);

esp_err_t crash_dump_erase(void);

#ifdef __cplusplus
}
#endif

#endif
