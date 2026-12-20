/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "crash_dump.h"

#include <stdlib.h>

#include "esp_core_dump.h"
#include "esp_flash.h"

#define CRASH_DUMP_CHUNK_SIZE 4096

bool crash_dump_present(void) {
    size_t address;
    size_t size;
    return esp_core_dump_image_get(&address, &size) == ESP_OK;
}

static esp_err_t crash_dump_stream(
    httpd_req_t *const req,
    const size_t address,
    const size_t size,
    uint8_t *const chunk
) {
    for (size_t offset = 0; offset < size; offset += CRASH_DUMP_CHUNK_SIZE) {
        const size_t length = size - offset < CRASH_DUMP_CHUNK_SIZE ? size - offset : CRASH_DUMP_CHUNK_SIZE;
        esp_err_t result = esp_flash_read(NULL, chunk, address + offset, length);
        if (result == ESP_OK) {
            result = httpd_resp_send_chunk(req, (const char *)chunk, (ssize_t)length);
        }
        if (result != ESP_OK) {
            return result;
        }
    }
    return httpd_resp_send_chunk(req, NULL, 0);
}

esp_err_t crash_dump_send(httpd_req_t *const req) {
    size_t address;
    size_t size;
    if (esp_core_dump_image_get(&address, &size) != ESP_OK) {
        return ESP_ERR_NOT_FOUND;
    }
    uint8_t *const chunk = malloc(CRASH_DUMP_CHUNK_SIZE);
    if (!chunk) {
        return ESP_ERR_NO_MEM;
    }
    httpd_resp_set_type(req, "application/octet-stream");
    httpd_resp_set_hdr(req, "Content-Disposition", "attachment; filename=\"crash-dump.elf\"");
    const esp_err_t result = crash_dump_stream(req, address, size, chunk);
    free(chunk);
    return result;
}

esp_err_t crash_dump_erase(void) {
    return esp_core_dump_image_erase();
}
