/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "outbound_weather.h"

#include <stdio.h>
#include <stdlib.h>

#include "api_codec.h"
#include "esp_heap_caps.h"
#include "esp_log.h"
#include "lights_fetch.h"
#include "lights_moments.h"

#define WEATHER_URL_SIZE 192
#define WEATHER_HUNDREDTHS 100
#define WEATHER_FREE_HEAP 32000
#define WEATHER_LARGEST_BLOCK 8000
#define WEATHER_PERCENT_LIMIT 100
#define WEATHER_PATH_SIZE 40

static const char *TAG = "weather";

bool outbound_weather_room(void) {
    return heap_caps_get_free_size(MALLOC_CAP_INTERNAL) >= WEATHER_FREE_HEAP
        && heap_caps_get_largest_free_block(MALLOC_CAP_INTERNAL) >= WEATHER_LARGEST_BLOCK;
}

static void weather_url(const ApiLightsLocation *const place, char *const out, const size_t size) {
    snprintf(
        out,
        size,
        "http://api.open-meteo.com/v1/forecast?latitude=%s%ld.%02ld&longitude=%s%ld.%02ld"
        "&hourly=cloud_cover&forecast_days=1&timezone=auto",
        place->latitude < 0 ? "-" : "",
        labs((long)place->latitude) / WEATHER_HUNDREDTHS,
        labs((long)place->latitude) % WEATHER_HUNDREDTHS,
        place->longitude < 0 ? "-" : "",
        labs((long)place->longitude) / WEATHER_HUNDREDTHS,
        labs((long)place->longitude) % WEATHER_HUNDREDTHS
    );
}

static int8_t weather_cloud_at(const char *const body, const int hour) {
    char path[WEATHER_PATH_SIZE];
    snprintf(path, sizeof(path), "hourly.cloud_cover.%d", hour);
    int64_t cloud = 0;
    if (!api_codec_find_integer(body, path, &cloud)) return LIGHTS_MOMENTS_NO_CLOUD;
    return cloud >= 0 && cloud <= WEATHER_PERCENT_LIMIT ? (int8_t)cloud : LIGHTS_MOMENTS_NO_CLOUD;
}

int8_t outbound_weather_read(const LightsWeatherRequest *const request, char *const body, const size_t size) {
    char url[WEATHER_URL_SIZE];
    weather_url(&request->location, url, sizeof(url));
    const bool fetched = lights_fetch_url(url, body, size) == ESP_OK;
    const int8_t cloud = fetched ? weather_cloud_at(body, request->hour) : LIGHTS_MOMENTS_NO_CLOUD;
    if (cloud == LIGHTS_MOMENTS_NO_CLOUD) {
        ESP_LOGW(TAG, "No cloud cover from Open-Meteo; dusk keeps to sunset");
    } else {
        ESP_LOGI(TAG, "Cloud cover at dusk %d%%", cloud);
    }
    return cloud;
}
