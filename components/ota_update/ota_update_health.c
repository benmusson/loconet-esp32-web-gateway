/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "esp_log.h"
#include "esp_ota_ops.h"
#include "esp_timer.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "ota_update.h"

#define OTA_UPDATE_CHECK_INTERVAL_MS 1000
#define OTA_UPDATE_HEALTH_STACK_SIZE 3072
#define OTA_UPDATE_HEALTH_PRIORITY 3
#define OTA_UPDATE_ROLLBACK_LOG_DELAY_MS 200
#define OTA_UPDATE_NEVER (-1)

static const char *TAG = "ota_update";

typedef struct OtaUpdateHealth {
    bool (*healthy)(void);
    uint32_t healthy_for_ms;
    uint32_t deadline_ms;
} OtaUpdateHealth;

static OtaUpdateHealth ota_update_health;

typedef struct OtaUpdateStateName {
    esp_ota_img_states_t state;
    const char *name;
} OtaUpdateStateName;

static const OtaUpdateStateName ota_update_state_names[] = {
    {ESP_OTA_IMG_NEW, "new"},
    {ESP_OTA_IMG_PENDING_VERIFY, "pending_verify"},
    {ESP_OTA_IMG_VALID, "valid"},
    {ESP_OTA_IMG_INVALID, "invalid"},
    {ESP_OTA_IMG_ABORTED, "aborted"},
};

static esp_ota_img_states_t ota_update_running_state(void) {
    esp_ota_img_states_t state = ESP_OTA_IMG_UNDEFINED;
    esp_ota_get_state_partition(esp_ota_get_running_partition(), &state);
    return state;
}

const char *ota_update_state(void) {
    const esp_ota_img_states_t state = ota_update_running_state();
    for (size_t i = 0; i < sizeof(ota_update_state_names) / sizeof(ota_update_state_names[0]); i++) {
        if (ota_update_state_names[i].state == state) {
            return ota_update_state_names[i].name;
        }
    }
    return "undefined";
}

const char *ota_update_partition(void) {
    return esp_ota_get_running_partition()->label;
}

static int64_t ota_update_now_ms(void) {
    return esp_timer_get_time() / 1000;
}

static void ota_update_health_task(void *const argument) {
    (void)argument;
    int64_t healthy_since_ms = OTA_UPDATE_NEVER;
    for (;;) {
        vTaskDelay(pdMS_TO_TICKS(OTA_UPDATE_CHECK_INTERVAL_MS));
        const int64_t now_ms = ota_update_now_ms();
        if (!ota_update_health.healthy()) {
            healthy_since_ms = OTA_UPDATE_NEVER;
        } else if (healthy_since_ms == OTA_UPDATE_NEVER) {
            healthy_since_ms = now_ms;
        }
        if (healthy_since_ms != OTA_UPDATE_NEVER && now_ms - healthy_since_ms >= ota_update_health.healthy_for_ms) {
            esp_ota_mark_app_valid_cancel_rollback();
            ESP_LOGI(TAG, "New firmware is healthy and kept");
            vTaskDelete(NULL);
        }
        if (now_ms >= ota_update_health.deadline_ms) {
            ESP_LOGE(TAG, "New firmware not healthy in time; rolling back");
            vTaskDelay(pdMS_TO_TICKS(OTA_UPDATE_ROLLBACK_LOG_DELAY_MS));
            esp_ota_mark_app_invalid_rollback_and_reboot();
        }
    }
}

void ota_update_confirm_when_healthy(
    bool (*const healthy)(void),
    const uint32_t healthy_for_ms,
    const uint32_t deadline_ms
) {
    if (ota_update_running_state() != ESP_OTA_IMG_PENDING_VERIFY) {
        return;
    }
    ota_update_health =
        (OtaUpdateHealth){.healthy = healthy, .healthy_for_ms = healthy_for_ms, .deadline_ms = deadline_ms};
    ESP_LOGW(TAG, "Running new firmware from %s; it rolls back unless healthy", ota_update_partition());
    xTaskCreate(
        ota_update_health_task,
        "ota_health",
        OTA_UPDATE_HEALTH_STACK_SIZE,
        NULL,
        OTA_UPDATE_HEALTH_PRIORITY,
        NULL
    );
}
