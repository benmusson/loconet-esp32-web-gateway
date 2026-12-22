/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_clock.h"

#include <time.h>

#include "device.h"
#include "lights_sun.h"
#include "network_time.h"

#define CLOCK_TM_YEAR_BASE 1900
#define CLOCK_MINUTES_PER_HOUR 60
#define CLOCK_SECONDS_PER_MINUTE 60
#define CLOCK_SECONDS_PER_DAY 86400

typedef struct ClockSunset {
    bool known;
    int32_t day;
    int32_t latitude;
    int32_t longitude;
    int16_t minute;
} ClockSunset;

static ClockSunset clock_sunset;

static int16_t clock_local_minute(const struct tm *const local) {
    return (int16_t)(local->tm_hour * CLOCK_MINUTES_PER_HOUR + local->tm_min);
}

static int16_t clock_sunset_minute(const int32_t day, const ApiLightsLocation *const location) {
    const int32_t utc = lights_sun_set(day, location->latitude, location->longitude);
    if (utc == LIGHTS_SUN_NONE) return LIGHTS_MOMENTS_NO_TIME;
    const time_t at = (time_t)day * CLOCK_SECONDS_PER_DAY + (time_t)utc * CLOCK_SECONDS_PER_MINUTE;
    struct tm local;
    localtime_r(&at, &local);
    return clock_local_minute(&local);
}

static int16_t clock_sunset_on(const int32_t day, const ApiLightsLocation *const location) {
    ClockSunset *const cache = &clock_sunset;
    const bool same = cache->known
                   && cache->day == day
                   && cache->latitude == location->latitude
                   && cache->longitude == location->longitude;
    if (same) return cache->minute;
    *cache = (ClockSunset){
        .known = true,
        .day = day,
        .latitude = location->latitude,
        .longitude = location->longitude,
        .minute = clock_sunset_minute(day, location),
    };
    return cache->minute;
}

void lights_clock_read(const ApiLightsLocation *const location, LightsMomentsClock *const out) {
    *out = (LightsMomentsClock){
        .now_ms = device_uptime_ms(),
        .sunset = LIGHTS_MOMENTS_NO_TIME,
        .cloud_cover = LIGHTS_MOMENTS_NO_CLOUD,
    };
    struct tm local;
    if (!network_time_local(&local)) return;
    out->known = true;
    out->day = lights_sun_day(local.tm_year + CLOCK_TM_YEAR_BASE, local.tm_mon + 1, local.tm_mday);
    out->minute = clock_local_minute(&local);
    if (location) out->sunset = clock_sunset_on(out->day, location);
}
