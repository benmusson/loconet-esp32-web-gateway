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
#include "task_stacks.h"
#include "local_clock.h"

#define WEATHER_TASK_PRIORITY 1
#define WEATHER_BODY_SIZE 2048
#define WEATHER_URL_SIZE 192
#define WEATHER_AFTERNOON_MIN (13 * 60)
#define WEATHER_BEFORE_DUSK_MIN 60
#define WEATHER_HUNDREDTHS 100
#define WEATHER_FREE_HEAP 32000
#define WEATHER_LARGEST_BLOCK 8000
#define WEATHER_NO_DAY INT32_MIN
#define WEATHER_PERCENT_LIMIT 100
#define WEATHER_PATH_SIZE 40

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
    char body[WEATHER_BODY_SIZE];
    TaskHandle_t task;
    StaticTask_t task_storage;
    StackType_t stack[TASK_WEATHER_STACK];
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
    int64_t cloud = 0;
    if (!api_codec_find_integer(body, path, &cloud)) return LIGHTS_MOMENTS_NO_CLOUD;
    return cloud >= 0 && cloud <= WEATHER_PERCENT_LIMIT ? (int)cloud : LIGHTS_MOMENTS_NO_CLOUD;
}

static void weather_fetch(const WeatherRead *const read) {
    char url[WEATHER_URL_SIZE];
    weather_url(read, url, sizeof(url));
    const bool fetched = lights_fetch_url(url, weather.body, sizeof(weather.body)) == ESP_OK;
    const int cloud = fetched ? weather_cloud_at(weather.body, read->hour) : LIGHTS_MOMENTS_NO_CLOUD;
    if (cloud != LIGHTS_MOMENTS_NO_CLOUD) {
        weather.cloud = (int8_t)cloud;
        weather.cloud_day = read->day;
        ESP_LOGI(TAG, "Cloud cover at dusk %d%%", cloud);
    } else {
        ESP_LOGW(TAG, "No cloud cover from Open-Meteo; dusk keeps to sunset");
    }
}

static void weather_task(void *const argument) {
    (void)argument;
    for (;;) {
        ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
        weather_fetch(&weather.read);
        weather.reading = false;
    }
}

void lights_weather_start(void) {
    weather.task = xTaskCreateStatic(
        weather_task,
        task_table[TASK_WEATHER].name,
        TASK_WEATHER_STACK,
        NULL,
        WEATHER_TASK_PRIORITY,
        weather.stack,
        &weather.task_storage
    );
}

static bool weather_has_room(void) {
    return heap_caps_get_free_size(MALLOC_CAP_INTERNAL) >= WEATHER_FREE_HEAP
        && heap_caps_get_largest_free_block(MALLOC_CAP_INTERNAL) >= WEATHER_LARGEST_BLOCK;
}

static bool weather_start(const LightsWeatherAsk *const ask) {
    if (!weather.task || weather.reading || !weather_has_room()) return false;
    weather.read = (WeatherRead){
        .location = ask->location,
        .day = ask->day,
        .hour = ask->dusk / CLOCK_MINUTES_PER_HOUR,
    };
    weather.reading = true;
    xTaskNotifyGive(weather.task);
    return true;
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
