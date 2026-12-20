#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_app_desc.h"
#include "esp_app_format.h"
#include "esp_core_dump.h"
#include "esp_flash.h"
#include "esp_log.h"
#include "esp_ota_ops.h"
#include "esp_partition.h"
#include "esp_system.h"
#include "esp_timer.h"

#include "http_server.h"
#include "system_api.h"
#include "wifi.h"

static const char *TAG = "system";

/* ---------- log ring ---------- */

#define LOG_RING_SIZE (16 * 1024)

static char s_ring[LOG_RING_SIZE];
static size_t s_ring_head;      /* next write position */
static bool s_ring_wrapped;
static portMUX_TYPE s_ring_lock = portMUX_INITIALIZER_UNLOCKED;
static vprintf_like_t s_orig_vprintf;

static void ring_append(const char *s, size_t n) {
    taskENTER_CRITICAL(&s_ring_lock);
    for (size_t i = 0; i < n; i++) {
        s_ring[s_ring_head++] = s[i];
        if (s_ring_head == LOG_RING_SIZE) {
            s_ring_head = 0;
            s_ring_wrapped = true;
        }
    }
    taskEXIT_CRITICAL(&s_ring_lock);
}

static int log_vprintf(const char *fmt, va_list args) {
    char line[256];
    va_list copy;
    va_copy(copy, args);
    int n = vsnprintf(line, sizeof(line), fmt, copy);
    va_end(copy);

    if (n > 0) {
        if (n >= (int)sizeof(line)) n = sizeof(line) - 1;
        /* Store without ANSI colour codes. */
        char clean[256];
        size_t m = 0;
        for (int i = 0; i < n; i++) {
            if (line[i] == 0x1b) {
                while (i < n && line[i] != 'm') i++;
                continue;
            }
            clean[m++] = line[i];
        }
        ring_append(clean, m);
    }
    return s_orig_vprintf(fmt, args);
}

void system_log_capture_start(void) {
    s_orig_vprintf = esp_log_set_vprintf(log_vprintf);
}

/* ---------- OTA health check / rollback ---------- */

#define HEALTH_CHECK_MS       1000
#define HEALTHY_FOR_MS        15000     /* Wi-Fi connected this long => image is good */
#define HEALTH_DEADLINE_MS    120000    /* not healthy by then => roll back */

static void health_task(void *arg) {
    int64_t connected_since = -1;
    for (;;) {
        vTaskDelay(pdMS_TO_TICKS(HEALTH_CHECK_MS));
        const int64_t now = esp_timer_get_time() / 1000;

        wifi_status_t ws;
        wifi_get_status(&ws);
        /* With no network saved there is nothing to prove: setup AP + HTTP up is enough. */
        const bool ok = ws.sta_connected || (!ws.sta_configured && ws.ap_active);
        if (!ok) connected_since = -1;
        else if (connected_since < 0) connected_since = now;

        if (connected_since >= 0 && now - connected_since >= HEALTHY_FOR_MS) {
            esp_ota_mark_app_valid_cancel_rollback();
            ESP_LOGI(TAG, "New firmware confirmed healthy; rollback cancelled");
            vTaskDelete(NULL);
        }
        if (now >= HEALTH_DEADLINE_MS) {
            ESP_LOGE(TAG, "New firmware not healthy after %d s; rolling back", HEALTH_DEADLINE_MS / 1000);
            vTaskDelay(pdMS_TO_TICKS(200));
            esp_ota_mark_app_invalid_rollback_and_reboot();
        }
    }
}

static const char *ota_state_name(esp_ota_img_states_t st) {
    switch (st) {
    case ESP_OTA_IMG_NEW: return "new";
    case ESP_OTA_IMG_PENDING_VERIFY: return "pending_verify";
    case ESP_OTA_IMG_VALID: return "valid";
    case ESP_OTA_IMG_INVALID: return "invalid";
    case ESP_OTA_IMG_ABORTED: return "aborted";
    default: return "undefined";
    }
}

void system_health_start(void) {
    esp_ota_img_states_t st;
    const esp_partition_t *running = esp_ota_get_running_partition();
    if (esp_ota_get_state_partition(running, &st) == ESP_OK && st == ESP_OTA_IMG_PENDING_VERIFY) {
        ESP_LOGW(TAG, "Running new firmware from %s; verifying (rollback in %d s if unhealthy)",
                 running->label, HEALTH_DEADLINE_MS / 1000);
        xTaskCreate(health_task, "ota_health", 3072, NULL, 3, NULL);
    }
}

static const char *reset_reason_name(esp_reset_reason_t r) {
    switch (r) {
    case ESP_RST_POWERON: return "power_on";
    case ESP_RST_EXT: return "external";
    case ESP_RST_SW: return "software";
    case ESP_RST_PANIC: return "panic";
    case ESP_RST_INT_WDT: return "interrupt_watchdog";
    case ESP_RST_TASK_WDT: return "task_watchdog";
    case ESP_RST_WDT: return "watchdog";
    case ESP_RST_DEEPSLEEP: return "deep_sleep";
    case ESP_RST_BROWNOUT: return "brownout";
    default: return "unknown";
    }
}

void system_add_status(cJSON *sys) {
    const esp_partition_t *running = esp_ota_get_running_partition();
    esp_ota_img_states_t st = ESP_OTA_IMG_UNDEFINED;
    esp_ota_get_state_partition(running, &st);

    cJSON_AddStringToObject(sys, "reset_reason", reset_reason_name(esp_reset_reason()));
    cJSON_AddStringToObject(sys, "partition", running->label);
    cJSON_AddStringToObject(sys, "ota_state", ota_state_name(st));

    size_t addr, size;
    cJSON_AddBoolToObject(sys, "coredump", esp_core_dump_image_get(&addr, &size) == ESP_OK);
}

/* ---------- HTTP handlers ---------- */

static void set_cors(httpd_req_t *req) {
    httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
}

static esp_err_t json_reply(httpd_req_t *req, const char *status, cJSON *root) {
    char *body = cJSON_PrintUnformatted(root);
    cJSON_Delete(root);
    set_cors(req);
    if (status) httpd_resp_set_status(req, status);
    httpd_resp_set_type(req, "application/json");
    esp_err_t err = httpd_resp_sendstr(req, body ? body : "{}");
    free(body);
    return err;
}

static esp_err_t json_error(httpd_req_t *req, const char *status, const char *message) {
    cJSON *root = cJSON_CreateObject();
    cJSON_AddStringToObject(root, "error", message);
    return json_reply(req, status, root);
}

static void restart_cb(void *arg) {
    esp_restart();
}

static void restart_soon(void) {
    static esp_timer_handle_t timer;
    if (!timer) {
        const esp_timer_create_args_t args = { .callback = restart_cb, .name = "restart" };
        esp_timer_create(&args, &timer);
    }
    esp_timer_start_once(timer, 1000 * 1000);
}

static esp_err_t reboot_post(httpd_req_t *req) {
    ESP_LOGW(TAG, "Reboot requested over HTTP");
    cJSON *root = cJSON_CreateObject();
    cJSON_AddBoolToObject(root, "restarting", true);
    restart_soon();
    return json_reply(req, NULL, root);
}

static esp_err_t log_get(httpd_req_t *req) {
    set_cors(req);
    httpd_resp_set_type(req, "text/plain; charset=utf-8");

    /* Copy under the lock, then send (sending can block). */
    char *copy = malloc(LOG_RING_SIZE);
    if (!copy) return httpd_resp_send_err(req, HTTPD_500_INTERNAL_SERVER_ERROR, "Out of memory");
    size_t len;
    taskENTER_CRITICAL(&s_ring_lock);
    if (s_ring_wrapped) {
        const size_t tail = LOG_RING_SIZE - s_ring_head;
        memcpy(copy, s_ring + s_ring_head, tail);
        memcpy(copy + tail, s_ring, s_ring_head);
        len = LOG_RING_SIZE;
    } else {
        memcpy(copy, s_ring, s_ring_head);
        len = s_ring_head;
    }
    taskEXIT_CRITICAL(&s_ring_lock);

    /* After wrapping, start at the first full line. */
    size_t start = 0;
    if (s_ring_wrapped) {
        while (start < len && copy[start] != '\n') start++;
        if (start < len) start++;
    }
    esp_err_t err = httpd_resp_send(req, copy + start, len - start);
    free(copy);
    return err;
}

static esp_err_t coredump_get(httpd_req_t *req) {
    size_t addr, size;
    if (esp_core_dump_image_get(&addr, &size) != ESP_OK) return json_error(req, "404 Not Found", "No core dump stored");

    set_cors(req);
    httpd_resp_set_type(req, "application/octet-stream");
    httpd_resp_set_hdr(req, "Content-Disposition", "attachment; filename=\"coredump.elf\"");

    uint8_t *buf = malloc(4096);
    if (!buf) return httpd_resp_send_err(req, HTTPD_500_INTERNAL_SERVER_ERROR, "Out of memory");
    esp_err_t err = ESP_OK;
    for (size_t off = 0; off < size && err == ESP_OK; off += 4096) {
        const size_t n = (size - off) < 4096 ? (size - off) : 4096;
        err = esp_flash_read(NULL, buf, addr + off, n);
        if (err == ESP_OK) err = httpd_resp_send_chunk(req, (const char *)buf, n);
    }
    free(buf);
    if (err == ESP_OK) err = httpd_resp_send_chunk(req, NULL, 0);
    return err;
}

static esp_err_t coredump_delete(httpd_req_t *req) {
    esp_err_t err = esp_core_dump_image_erase();
    if (err != ESP_OK) return json_error(req, "500 Internal Server Error", esp_err_to_name(err));
    set_cors(req);
    httpd_resp_set_status(req, "204 No Content");
    return httpd_resp_send(req, NULL, 0);
}

/* Body: the raw app image (build/<project>.bin). */
static esp_err_t ota_post(httpd_req_t *req) {
    const esp_partition_t *target = esp_ota_get_next_update_partition(NULL);
    if (!target) return json_error(req, "500 Internal Server Error", "No OTA partition available");
    if (req->content_len == 0 || req->content_len > target->size) {
        return json_error(req, "400 Bad Request", "Body must be the firmware image (.bin), no larger than the OTA partition");
    }

    const size_t header_len = sizeof(esp_image_header_t) + sizeof(esp_image_segment_header_t) + sizeof(esp_app_desc_t);
    char *buf = malloc(4096);
    if (!buf) return json_error(req, "500 Internal Server Error", "Out of memory");

    esp_ota_handle_t ota = 0;
    size_t received = 0;
    bool begun = false;
    const char *fail = NULL;
    char reason[96];

    while (received < req->content_len) {
        int r = httpd_req_recv(req, buf, 4096);
        if (r == HTTPD_SOCK_ERR_TIMEOUT) continue;
        if (r <= 0) { fail = "Upload interrupted"; break; }

        if (!begun) {
            /* First chunk: check it's an app image for this project before touching flash. */
            if (r < (int)header_len || ((esp_image_header_t *)buf)->magic != ESP_IMAGE_HEADER_MAGIC) {
                fail = "Not an ESP32 app image";
                break;
            }
            const esp_app_desc_t *desc = (const esp_app_desc_t *)(buf + sizeof(esp_image_header_t) + sizeof(esp_image_segment_header_t));
            const esp_app_desc_t *mine = esp_app_get_description();
            if (strncmp(desc->project_name, mine->project_name, sizeof(desc->project_name)) != 0) {
                snprintf(reason, sizeof(reason), "Image is for project '%.32s', not '%.32s'", desc->project_name, mine->project_name);
                fail = reason;
                break;
            }
            ESP_LOGW(TAG, "OTA: receiving %s %s (%d bytes) into %s",
                     desc->project_name, desc->version, req->content_len, target->label);
            if (esp_ota_begin(target, OTA_WITH_SEQUENTIAL_WRITES, &ota) != ESP_OK) { fail = "esp_ota_begin failed"; break; }
            begun = true;
        }

        if (esp_ota_write(ota, buf, r) != ESP_OK) { fail = "Flash write failed"; break; }
        received += r;
    }
    free(buf);

    if (!fail && esp_ota_end(ota) != ESP_OK) {
        begun = false;      /* esp_ota_end frees the handle even on failure */
        fail = "Image failed verification";
    } else if (fail && begun) {
        esp_ota_abort(ota);
    }
    if (!fail && esp_ota_set_boot_partition(target) != ESP_OK) fail = "Could not select the new image";

    if (fail) {
        ESP_LOGE(TAG, "OTA failed: %s", fail);
        return json_error(req, "400 Bad Request", fail);
    }

    ESP_LOGW(TAG, "OTA: %u bytes written to %s; restarting", (unsigned)received, target->label);
    cJSON *root = cJSON_CreateObject();
    cJSON_AddNumberToObject(root, "bytes", received);
    cJSON_AddStringToObject(root, "partition", target->label);
    cJSON_AddBoolToObject(root, "restarting", true);
    cJSON_AddStringToObject(root, "note", "The new image must stay on Wi-Fi for 15 s or it is rolled back.");
    restart_soon();
    return json_reply(req, NULL, root);
}

esp_err_t system_api_register(httpd_handle_t server) {
    const httpd_uri_t routes[] = {
        { .uri = "/api/system/ota", .method = HTTP_POST, .handler = ota_post },
        { .uri = "/api/system/reboot", .method = HTTP_POST, .handler = reboot_post },
        { .uri = "/api/system/log", .method = HTTP_GET, .handler = log_get },
        { .uri = "/api/system/coredump", .method = HTTP_GET, .handler = coredump_get },
        { .uri = "/api/system/coredump", .method = HTTP_DELETE, .handler = coredump_delete },
    };
    for (size_t i = 0; i < sizeof(routes) / sizeof(routes[0]); i++) {
        esp_err_t err = http_server_register_route(server, &routes[i]);
        if (err != ESP_OK) return err;
    }
    return ESP_OK;
}
