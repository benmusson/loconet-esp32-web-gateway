/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "http_fetch.h"

#include <stdio.h>

#include "esp_http_client.h"

#define HTTP_FETCH_URL_SIZE 96
#define HTTP_FETCH_TIMEOUT_MS 3000
#define HTTP_FETCH_URL_TIMEOUT_MS 2000
#define HTTP_FETCH_OK 200

static esp_err_t http_fetch_body(esp_http_client_handle_t client, char *const body, const size_t size) {
    size_t length = 0;
    while (length < size - 1) {
        const int read = esp_http_client_read(client, body + length, (int)(size - 1 - length));
        if (read < 0) return ESP_FAIL;
        if (read == 0) break;
        length += (size_t)read;
    }
    body[length] = '\0';
    return ESP_OK;
}

static esp_err_t http_fetch_open(esp_http_client_handle_t client, char *const body, const size_t size) {
    const esp_err_t opened = esp_http_client_open(client, 0);
    if (opened != ESP_OK) return opened;
    esp_http_client_fetch_headers(client);
    const esp_err_t result =
        esp_http_client_get_status_code(client) == HTTP_FETCH_OK ? http_fetch_body(client, body, size) : ESP_FAIL;
    esp_http_client_close(client);
    return result;
}

static esp_err_t http_fetch_with(const esp_http_client_config_t *const config, char *const body, const size_t size) {
    esp_http_client_handle_t client = esp_http_client_init(config);
    if (!client) return ESP_ERR_NO_MEM;
    const esp_err_t result = http_fetch_open(client, body, size);
    esp_http_client_cleanup(client);
    return result;
}

esp_err_t http_fetch(const char *const address, const char *const path, char *const body, const size_t size) {
    char url[HTTP_FETCH_URL_SIZE];
    snprintf(url, sizeof(url), "http://%s%s", address, path);
    const esp_http_client_config_t config = {.url = url, .timeout_ms = HTTP_FETCH_TIMEOUT_MS};
    return http_fetch_with(&config, body, size);
}

esp_err_t http_fetch_url(const char *const url, char *const body, const size_t size) {
    const esp_http_client_config_t config = {.url = url, .timeout_ms = HTTP_FETCH_URL_TIMEOUT_MS};
    return http_fetch_with(&config, body, size);
}
