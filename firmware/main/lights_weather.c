/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_weather.h"

#include <stdio.h>
#include <stdlib.h>

#include "api_codec.h"
#include "esp_heap_caps.h"
#include "esp_log.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "lights_fetch.h"
#include "perf_counters.h"
#include "task_stacks.h"

#define WEATHER_TASK_PRIORITY 1
#define WEATHER_BODY_SIZE 2048
#define WEATHER_URL_SIZE 192
#define WEATHER_AFTERNOON_MIN (13 * 60)
#define WEATHER_BEFORE_DUSK_MIN 60
#define WEATHER_MINUTES_PER_HOUR 60
#define WEATHER_HUNDREDTHS 100
#define WEATHER_FREE_HEAP 32000
#define WEATHER_LARGEST_BLOCK 8000
#define WEATHER_NO_DAY INT32_MIN
#define WEATHER_PERCENT_LIMIT 100
#define WEATHER_PATH_SIZE 40
#define WEATHER_NUMBER_SIZE 24

static const char *TAG = "weather";

typedef struct WeatherRead {
    ApiLightsLocation location;
    int32_t day;
    int hour;
} WeatherRead;

typedef struct Weather {
    volatile bool reading;
    volatile int32_t cloud_day;
    volatile int8_t cloud;
    int32_t afternoon_day;
    int32_t before_dusk_day;
    int16_t last_minute;
    WeatherRead read;
} Weather;

static Weather weather = {
    .cloud_day = WEATHER_NO_DAY,
    .cloud = LIGHTS_MOMENTS_NO_CLOUD,
    .afternoon_day = WEATHER_NO_DAY,
    .before_dusk_day = WEATHER_NO_DAY,
    .last_minute = -1,
};

int8_t lights_weather_cloud(const int32_t day) {
    return weather.cloud_day == day ? weather.cloud : LIGHTS_MOMENTS_NO_CLOUD;
}

static void weather_url(const WeatherRead *const read, char *const out, const size_t size) {
    const ApiLightsLocation *const place = &read->location;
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

static int weather_cloud_at(const char *const body, const int hour) {
    char path[WEATHER_PATH_SIZE];
    snprintf(path, sizeof(path), "hourly.cloud_cover.%d", hour);
    char found[WEATHER_NUMBER_SIZE];
    if (!api_codec_find(body, path, found, sizeof(found))) return LIGHTS_MOMENTS_NO_CLOUD;
    char *end = NULL;
    const long cloud = strtol(found, &end, 10);
    const bool whole = end != found && *end == '\0';
    return whole && cloud >= 0 && cloud <= WEATHER_PERCENT_LIMIT ? (int)cloud : LIGHTS_MOMENTS_NO_CLOUD;
}

static void weather_task(void *const argument) {
    const WeatherRead *const read = argument;
    char url[WEATHER_URL_SIZE];
    weather_url(read, url, sizeof(url));
    char *const body = perf_malloc(PERF_TAG_WEATHER, WEATHER_BODY_SIZE);
    const bool fetched = body && lights_fetch_url(url, body, WEATHER_BODY_SIZE) == ESP_OK;
    const int cloud = fetched ? weather_cloud_at(body, read->hour) : LIGHTS_MOMENTS_NO_CLOUD;
    perf_free(body);
    if (cloud != LIGHTS_MOMENTS_NO_CLOUD) {
        weather.cloud = (int8_t)cloud;
        weather.cloud_day = read->day;
        ESP_LOGI(TAG, "Cloud cover at dusk %d%%", cloud);
    } else {
        ESP_LOGW(TAG, "No cloud cover from Open-Meteo; dusk keeps to sunset");
    }
    weather.reading = false;
    vTaskDelete(NULL);
}

static bool weather_has_room(void) {
    return heap_caps_get_free_size(MALLOC_CAP_INTERNAL) >= WEATHER_FREE_HEAP
        && heap_caps_get_largest_free_block(MALLOC_CAP_INTERNAL) >= WEATHER_LARGEST_BLOCK;
}

static bool weather_start(const LightsWeatherAsk *const ask) {
    if (weather.reading || !weather_has_room()) return false;
    weather.read = (WeatherRead){
        .location = ask->location,
        .day = ask->day,
        .hour = ask->dusk / WEATHER_MINUTES_PER_HOUR,
    };
    weather.reading = true;
    const BaseType_t created = xTaskCreate(
        weather_task,
        task_table[TASK_WEATHER].name,
        task_table[TASK_WEATHER].stack,
        &weather.read,
        WEATHER_TASK_PRIORITY,
        NULL
    );
    if (created != pdPASS) weather.reading = false;
    return created == pdPASS;
}

static bool weather_due(int32_t *const done_day, const LightsWeatherAsk *const ask, const bool now) {
    if (!now || *done_day == ask->day) return false;
    if (!weather_start(ask)) return false;
    *done_day = ask->day;
    return true;
}

void lights_weather_consider(const LightsWeatherAsk *const ask) {
    if (ask->minute == weather.last_minute) return;
    weather.last_minute = ask->minute;
    if (!ask->wanted || ask->dusk == LIGHTS_MOMENTS_NO_TIME) return;
    const bool before_dusk = ask->minute >= ask->dusk - WEATHER_BEFORE_DUSK_MIN && ask->minute < ask->dusk;
    const bool afternoon = ask->minute >= WEATHER_AFTERNOON_MIN && ask->minute < ask->dusk && !before_dusk;
    if (weather_due(&weather.before_dusk_day, ask, before_dusk)) return;
    weather_due(&weather.afternoon_day, ask, afternoon);
}
