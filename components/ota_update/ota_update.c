/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "ota_update.h"

#include <stdlib.h>
#include <string.h>

#include "esp_app_desc.h"
#include "esp_app_format.h"
#include "esp_log.h"
#include "esp_ota_ops.h"

#define OTA_UPDATE_CHUNK_SIZE 4096
#define OTA_UPDATE_HEADER_SIZE                                                                                         \
    (sizeof(esp_image_header_t) + sizeof(esp_image_segment_header_t) + sizeof(esp_app_desc_t))

static const char *TAG = "ota_update";

static const char *const ota_update_messages[] = {
    [OTA_UPDATE_OK] = "Installed",
    [OTA_UPDATE_NO_PARTITION] = "There is no OTA partition to write to",
    [OTA_UPDATE_BAD_SIZE] = "The body must be the app image (.bin), no larger than the OTA partition",
    [OTA_UPDATE_INTERRUPTED] = "The upload stopped before the whole image arrived",
    [OTA_UPDATE_NOT_AN_IMAGE] = "The file is not an ESP32 app image",
    [OTA_UPDATE_OTHER_PROJECT] = "The image is for a different project",
    [OTA_UPDATE_WRITE_FAILED] = "Writing the image to flash failed",
    [OTA_UPDATE_VERIFY_FAILED] = "The image failed verification",
};

typedef struct OtaUpdateSession {
    const esp_partition_t *target;
    esp_ota_handle_t handle;
    bool begun;
    size_t received;
} OtaUpdateSession;

const char *ota_update_result_message(const OtaUpdateResult result) {
    return ota_update_messages[result];
}

static OtaUpdateResult ota_update_check_image(const uint8_t *const first_chunk, const int size) {
    const esp_image_header_t *const header = (const esp_image_header_t *)first_chunk;
    if (size < (int)OTA_UPDATE_HEADER_SIZE || header->magic != ESP_IMAGE_HEADER_MAGIC) {
        return OTA_UPDATE_NOT_AN_IMAGE;
    }
    const esp_app_desc_t *const image =
        (const esp_app_desc_t *)(first_chunk + sizeof(esp_image_header_t) + sizeof(esp_image_segment_header_t));
    const esp_app_desc_t *const running = esp_app_get_description();
    if (strncmp(image->project_name, running->project_name, sizeof(image->project_name)) != 0) {
        return OTA_UPDATE_OTHER_PROJECT;
    }
    ESP_LOGW(TAG, "Receiving %s %s", image->project_name, image->version);
    return OTA_UPDATE_OK;
}

static OtaUpdateResult ota_update_write(OtaUpdateSession *const session, const uint8_t *const chunk, const int size) {
    if (!session->begun) {
        const OtaUpdateResult checked = ota_update_check_image(chunk, size);
        if (checked != OTA_UPDATE_OK) {
            return checked;
        }
        if (esp_ota_begin(session->target, OTA_WITH_SEQUENTIAL_WRITES, &session->handle) != ESP_OK) {
            return OTA_UPDATE_WRITE_FAILED;
        }
        session->begun = true;
    }
    if (esp_ota_write(session->handle, chunk, (size_t)size) != ESP_OK) {
        return OTA_UPDATE_WRITE_FAILED;
    }
    session->received += (size_t)size;
    return OTA_UPDATE_OK;
}

static OtaUpdateResult ota_update_receive_body(
    httpd_req_t *const req,
    OtaUpdateSession *const session,
    uint8_t *const chunk
) {
    while (session->received < req->content_len) {
        const int size = httpd_req_recv(req, (char *)chunk, OTA_UPDATE_CHUNK_SIZE);
        if (size == HTTPD_SOCK_ERR_TIMEOUT) {
            continue;
        }
        if (size <= 0) {
            return OTA_UPDATE_INTERRUPTED;
        }
        const OtaUpdateResult written = ota_update_write(session, chunk, size);
        if (written != OTA_UPDATE_OK) {
            return written;
        }
    }
    return OTA_UPDATE_OK;
}

static OtaUpdateResult ota_update_finish(OtaUpdateSession *const session, const OtaUpdateResult received) {
    if (received != OTA_UPDATE_OK) {
        if (session->begun) {
            esp_ota_abort(session->handle);
        }
        return received;
    }
    if (esp_ota_end(session->handle) != ESP_OK) {
        return OTA_UPDATE_VERIFY_FAILED;
    }
    return esp_ota_set_boot_partition(session->target) == ESP_OK ? OTA_UPDATE_OK : OTA_UPDATE_WRITE_FAILED;
}

OtaUpdateResult ota_update_receive(httpd_req_t *const req, OtaUpdateWritten *const out) {
    OtaUpdateSession session = {.target = esp_ota_get_next_update_partition(NULL), .begun = false, .received = 0};
    if (!session.target) {
        return OTA_UPDATE_NO_PARTITION;
    }
    if (req->content_len == 0 || req->content_len > session.target->size) {
        return OTA_UPDATE_BAD_SIZE;
    }
    uint8_t *const chunk = malloc(OTA_UPDATE_CHUNK_SIZE);
    if (!chunk) {
        return OTA_UPDATE_WRITE_FAILED;
    }
    const OtaUpdateResult received = ota_update_receive_body(req, &session, chunk);
    free(chunk);
    const OtaUpdateResult result = ota_update_finish(&session, received);
    if (result != OTA_UPDATE_OK) {
        ESP_LOGE(TAG, "Update failed: %s", ota_update_result_message(result));
        return result;
    }
    *out = (OtaUpdateWritten){.bytes = session.received};
    strlcpy(out->partition, session.target->label, sizeof(out->partition));
    ESP_LOGW(TAG, "Wrote %u bytes to %s", (unsigned)session.received, session.target->label);
    return OTA_UPDATE_OK;
}
