#include <stdbool.h>

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_event.h"
#include "esp_log.h"
#include "esp_netif.h"
#include "nvs_flash.h"

#include "http_server.h"
#include "loconet_bridge.h"
#include "status_led.h"
#include "system_api.h"
#include "wifi.h"

static const char *TAG = "main";

static void init_nvs(void) {
    esp_err_t err = nvs_flash_init();
    if (err == ESP_ERR_NVS_NO_FREE_PAGES || err == ESP_ERR_NVS_NEW_VERSION_FOUND) {
        ESP_LOGW(TAG, "NVS partition layout changed, erasing");
        ESP_ERROR_CHECK(nvs_flash_erase());
        err = nvs_flash_init();
    }
    ESP_ERROR_CHECK(err);
}

void app_main(void) {
    system_log_capture_start();     /* first, so /api/system/log has the boot messages */
    ESP_LOGI(TAG, "LocoNet Web Gateway starting");

    init_nvs();
    ESP_ERROR_CHECK(esp_netif_init());
    ESP_ERROR_CHECK(esp_event_loop_create_default());

    wifi_start();

    const bool http_ok = http_server_start() == ESP_OK;
    loconet_bridge_start();     /* also initialises the layout state the LEDs read */

    status_led_start();
    system_health_start();          /* confirm or roll back a freshly installed image */

#ifdef GATEWAY_TEST_CRASH_ON_BOOT
    /* Test build only (idf.py -DGATEWAY_TEST_CRASH_ON_BOOT=1): crash before the image is
     * confirmed, to exercise rollback and core dumps. Never set in normal builds. */
    ESP_LOGE(TAG, "GATEWAY_TEST_CRASH_ON_BOOT: crashing in 3 s");
    vTaskDelay(pdMS_TO_TICKS(3000));
    abort();
#endif
    if (!http_ok) status_led_set_fault();
}
