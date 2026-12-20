#include <string.h>

#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "esp_event.h"
#include "esp_log.h"
#include "esp_mac.h"
#include "esp_netif.h"
#include "esp_system.h"
#include "esp_timer.h"
#include "esp_wifi.h"
#include "mdns.h"
#include "nvs.h"

#include "wifi.h"

static const char *TAG = "wifi";

#define NVS_NAMESPACE        "net"
#define STA_FAILS_BEFORE_AP  5
#define RETRY_MAX_DELAY_MS   10000

static esp_netif_t *s_sta_netif;
static esp_netif_t *s_ap_netif;
static esp_timer_handle_t s_retry_timer;
static esp_timer_handle_t s_restart_timer;
static SemaphoreHandle_t s_lock;

static wifi_status_t s_status;
static char s_sta_pass[WIFI_PASS_MAX];
static int s_sta_fails;
/* Set when new settings were saved over HTTP and haven't connected yet; if they fail,
 * the previous network is restored so a remote user isn't locked out. */
static bool s_trial;
static char s_prev_ssid[WIFI_SSID_MAX];
static char s_prev_pass[WIFI_PASS_MAX];

static void nvs_get_str_or(nvs_handle_t h, const char *key, char *out, size_t len, const char *fallback) {
    size_t n = len;
    if (nvs_get_str(h, key, out, &n) != ESP_OK) {
        strlcpy(out, fallback, len);
    }
}

static void load_config(void) {
    nvs_handle_t h;
    if (nvs_open(NVS_NAMESPACE, NVS_READONLY, &h) == ESP_OK) {
        nvs_get_str_or(h, "ssid", s_status.sta_ssid, sizeof(s_status.sta_ssid), "");
        nvs_get_str_or(h, "pass", s_sta_pass, sizeof(s_sta_pass), "");
        nvs_get_str_or(h, "host", s_status.hostname, sizeof(s_status.hostname), WIFI_DEFAULT_HOSTNAME);
        nvs_get_str_or(h, "ssid_prev", s_prev_ssid, sizeof(s_prev_ssid), "");
        nvs_get_str_or(h, "pass_prev", s_prev_pass, sizeof(s_prev_pass), "");
        uint8_t trial = 0;
        nvs_get_u8(h, "trial", &trial);
        s_trial = trial && s_prev_ssid[0] != '\0';
        nvs_close(h);
    } else {
        s_status.sta_ssid[0] = '\0';
        s_sta_pass[0] = '\0';
        strlcpy(s_status.hostname, WIFI_DEFAULT_HOSTNAME, sizeof(s_status.hostname));
    }
    s_status.sta_configured = s_status.sta_ssid[0] != '\0';
}

static void start_ap(void) {
    if (s_status.ap_active) return;

    uint8_t mac[6];
    esp_read_mac(mac, ESP_MAC_WIFI_SOFTAP);
    snprintf(s_status.ap_ssid, sizeof(s_status.ap_ssid), "LocoNet-GW-%02X%02X", mac[4], mac[5]);

    wifi_config_t ap = {
        .ap = {
            .channel = 1,
            .max_connection = 4,
            .authmode = WIFI_AUTH_OPEN,
        },
    };
    strlcpy((char *)ap.ap.ssid, s_status.ap_ssid, sizeof(ap.ap.ssid));
    ap.ap.ssid_len = strlen(s_status.ap_ssid);

    wifi_mode_t mode = s_status.sta_configured ? WIFI_MODE_APSTA : WIFI_MODE_AP;
    ESP_ERROR_CHECK(esp_wifi_set_mode(mode));
    ESP_ERROR_CHECK(esp_wifi_set_config(WIFI_IF_AP, &ap));

    esp_netif_ip_info_t ip;
    esp_netif_get_ip_info(s_ap_netif, &ip);
    snprintf(s_status.ap_ip, sizeof(s_status.ap_ip), IPSTR, IP2STR(&ip.ip));
    s_status.ap_active = true;
    ESP_LOGW(TAG, "Setup access point \"%s\" active, open http://%s/", s_status.ap_ssid, s_status.ap_ip);
}

static void stop_ap(void) {
    if (!s_status.ap_active) return;
    ESP_ERROR_CHECK(esp_wifi_set_mode(WIFI_MODE_STA));
    s_status.ap_active = false;
    s_status.ap_ip[0] = '\0';
    ESP_LOGI(TAG, "Setup access point stopped");
}

static void retry_cb(void *arg) {
    esp_wifi_connect();
}

static void restart_cb(void *arg) {
    esp_restart();
}

static void set_trial(bool trial) {
    nvs_handle_t h;
    if (nvs_open(NVS_NAMESPACE, NVS_READWRITE, &h) != ESP_OK) return;
    nvs_set_u8(h, "trial", trial ? 1 : 0);
    nvs_commit(h);
    nvs_close(h);
    s_trial = trial;
}

/* New settings never connected: put the previous network back and restart. */
static void revert_to_previous(void) {
    nvs_handle_t h;
    if (nvs_open(NVS_NAMESPACE, NVS_READWRITE, &h) != ESP_OK) return;
    nvs_set_str(h, "ssid", s_prev_ssid);
    nvs_set_str(h, "pass", s_prev_pass);
    nvs_set_u8(h, "trial", 0);
    nvs_commit(h);
    nvs_close(h);
    s_trial = false;
    ESP_LOGE(TAG, "Couldn't join \"%s\"; restoring previous network \"%s\" and restarting",
             s_status.sta_ssid, s_prev_ssid);
    esp_timer_start_once(s_restart_timer, 500 * 1000);
}

static void on_wifi_event(void *arg, esp_event_base_t base, int32_t id, void *data) {
    switch (id) {
    case WIFI_EVENT_STA_START:
        esp_wifi_connect();
        break;

    case WIFI_EVENT_STA_DISCONNECTED: {
        const wifi_event_sta_disconnected_t *d = data;
        xSemaphoreTake(s_lock, portMAX_DELAY);
        s_status.sta_connected = false;
        s_status.sta_ip[0] = '\0';
        s_sta_fails++;
        const bool revert = s_trial && s_sta_fails >= STA_FAILS_BEFORE_AP;
        if (s_sta_fails >= STA_FAILS_BEFORE_AP && !revert) start_ap();
        xSemaphoreGive(s_lock);

        if (revert) {
            revert_to_previous();
            break;
        }

        int delay_ms = s_sta_fails * 1000;
        if (delay_ms > RETRY_MAX_DELAY_MS) delay_ms = RETRY_MAX_DELAY_MS;
        ESP_LOGW(TAG, "Disconnected from \"%s\" (reason %d), retry %d in %d ms",
                 s_status.sta_ssid, d->reason, s_sta_fails, delay_ms);
        esp_timer_stop(s_retry_timer);
        esp_timer_start_once(s_retry_timer, (uint64_t)delay_ms * 1000);
        break;
    }

    case WIFI_EVENT_AP_STACONNECTED:
        ESP_LOGI(TAG, "Client joined setup access point");
        break;

    default:
        break;
    }
}

static void on_ip_event(void *arg, esp_event_base_t base, int32_t id, void *data) {
    if (id != IP_EVENT_STA_GOT_IP) return;
    const ip_event_got_ip_t *e = data;

    xSemaphoreTake(s_lock, portMAX_DELAY);
    s_sta_fails = 0;
    s_status.sta_connected = true;
    snprintf(s_status.sta_ip, sizeof(s_status.sta_ip), IPSTR, IP2STR(&e->ip_info.ip));
    stop_ap();
    xSemaphoreGive(s_lock);
    if (s_trial) {
        set_trial(false);
        ESP_LOGI(TAG, "New Wi-Fi settings confirmed");
    }

    ESP_LOGI(TAG, "Connected to \"%s\", open http://%s/ or http://%s.local/",
             s_status.sta_ssid, s_status.sta_ip, s_status.hostname);
}

static void start_mdns(void) {
    ESP_ERROR_CHECK(mdns_init());
    mdns_hostname_set(s_status.hostname);
    mdns_instance_name_set("LocoNet Web Gateway");
    mdns_service_add(NULL, "_http", "_tcp", 80, NULL, 0);
}

void wifi_start(void) {
    s_lock = xSemaphoreCreateMutex();
    load_config();

    s_sta_netif = esp_netif_create_default_wifi_sta();
    s_ap_netif = esp_netif_create_default_wifi_ap();
    esp_netif_set_hostname(s_sta_netif, s_status.hostname);

    wifi_init_config_t cfg = WIFI_INIT_CONFIG_DEFAULT();
    ESP_ERROR_CHECK(esp_wifi_init(&cfg));
    ESP_ERROR_CHECK(esp_wifi_set_storage(WIFI_STORAGE_RAM));
    ESP_ERROR_CHECK(esp_event_handler_register(WIFI_EVENT, ESP_EVENT_ANY_ID, on_wifi_event, NULL));
    ESP_ERROR_CHECK(esp_event_handler_register(IP_EVENT, IP_EVENT_STA_GOT_IP, on_ip_event, NULL));

    const esp_timer_create_args_t retry_args = { .callback = retry_cb, .name = "wifi_retry" };
    ESP_ERROR_CHECK(esp_timer_create(&retry_args, &s_retry_timer));
    const esp_timer_create_args_t restart_args = { .callback = restart_cb, .name = "wifi_restart" };
    ESP_ERROR_CHECK(esp_timer_create(&restart_args, &s_restart_timer));

    if (s_status.sta_configured) {
        wifi_config_t sta = {
            .sta = {
                .threshold.authmode = WIFI_AUTH_OPEN,
                .sae_pwe_h2e = WPA3_SAE_PWE_BOTH,
            },
        };
        strlcpy((char *)sta.sta.ssid, s_status.sta_ssid, sizeof(sta.sta.ssid));
        strlcpy((char *)sta.sta.password, s_sta_pass, sizeof(sta.sta.password));
        ESP_ERROR_CHECK(esp_wifi_set_mode(WIFI_MODE_STA));
        ESP_ERROR_CHECK(esp_wifi_set_config(WIFI_IF_STA, &sta));
        ESP_LOGI(TAG, "Connecting to \"%s\" as %s", s_status.sta_ssid, s_status.hostname);
    } else {
        ESP_LOGW(TAG, "No Wi-Fi network saved");
        start_ap();
    }

    ESP_ERROR_CHECK(esp_wifi_start());
    start_mdns();
}

void wifi_get_status(wifi_status_t *status) {
    xSemaphoreTake(s_lock, portMAX_DELAY);
    *status = s_status;
    xSemaphoreGive(s_lock);

    wifi_ap_record_t ap;
    status->sta_rssi = (status->sta_connected && esp_wifi_sta_get_ap_info(&ap) == ESP_OK) ? ap.rssi : 0;
}

esp_err_t wifi_save_config(const char *ssid, const char *password, const char *hostname) {
    if (!ssid || strlen(ssid) >= WIFI_SSID_MAX) return ESP_ERR_INVALID_ARG;
    if (password && strlen(password) >= WIFI_PASS_MAX) return ESP_ERR_INVALID_ARG;
    if (hostname) {
        size_t n = strlen(hostname);
        if (n == 0 || n >= WIFI_HOSTNAME_MAX || hostname[0] == '-') return ESP_ERR_INVALID_ARG;
        for (size_t i = 0; i < n; i++) {
            char c = hostname[i];
            bool ok = (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '-';
            if (!ok) return ESP_ERR_INVALID_ARG;
        }
    }

    nvs_handle_t h;
    esp_err_t err = nvs_open(NVS_NAMESPACE, NVS_READWRITE, &h);
    if (err != ESP_OK) return err;

    /* Keep the current (working) network so a failed change can be undone automatically. */
    if (s_status.sta_ssid[0] != '\0' && strcmp(ssid, s_status.sta_ssid) != 0) {
        err = nvs_set_str(h, "ssid_prev", s_status.sta_ssid);
        if (err == ESP_OK) err = nvs_set_str(h, "pass_prev", s_sta_pass);
        if (err == ESP_OK) err = nvs_set_u8(h, "trial", 1);
    } else if (password && s_status.sta_ssid[0] != '\0') {
        /* Same network, new password: keep the old password as the fallback. */
        err = nvs_set_str(h, "ssid_prev", s_status.sta_ssid);
        if (err == ESP_OK) err = nvs_set_str(h, "pass_prev", s_sta_pass);
        if (err == ESP_OK) err = nvs_set_u8(h, "trial", 1);
    }

    if (err == ESP_OK) err = nvs_set_str(h, "ssid", ssid);
    if (err == ESP_OK && password) err = nvs_set_str(h, "pass", password);
    if (err == ESP_OK && hostname) err = nvs_set_str(h, "host", hostname);
    if (err == ESP_OK) err = nvs_commit(h);
    nvs_close(h);

    if (err == ESP_OK) {
        ESP_LOGW(TAG, "Network settings saved, restarting");
        esp_timer_start_once(s_restart_timer, 1000 * 1000);
    }
    return err;
}
