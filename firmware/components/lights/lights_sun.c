/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_sun.h"

#include <math.h>

#define SUN_PI 3.14159265358979323846
#define SUN_HUNDREDTHS 100.0
#define SUN_J2000 2451545.0
#define SUN_UNIX_EPOCH_JD 2440587.5
#define SUN_J2000_UNIX_DAY 10957
#define SUN_MINUTES_PER_DAY 1440.0
#define SUN_FULL_TURN 360.0
#define SUN_ANOMALY_AT_J2000 357.5291
#define SUN_ANOMALY_PER_DAY 0.98560028
#define SUN_PERIHELION 102.9372
#define SUN_HALF_TURN 180.0
#define SUN_TILT 23.4397
#define SUN_HORIZON (-0.833)
#define SUN_DAYS_PER_ERA 146097
#define SUN_YEARS_PER_ERA 400
#define SUN_DAYS_BEFORE_1970 719468

static double sun_radians(const double degrees) {
    return degrees * SUN_PI / SUN_HALF_TURN;
}

static double sun_turn(const double degrees) {
    const double turned = fmod(degrees, SUN_FULL_TURN);
    return turned < 0 ? turned + SUN_FULL_TURN : turned;
}

int32_t lights_sun_day(const int year, const int month, const int day) {
    const int shifted = month <= 2 ? year - 1 : year;
    const int era = (shifted >= 0 ? shifted : shifted - (SUN_YEARS_PER_ERA - 1)) / SUN_YEARS_PER_ERA;
    const int year_of_era = shifted - era * SUN_YEARS_PER_ERA;
    const int month_from_march = month > 2 ? month - 3 : month + 9;
    const int day_of_year = (153 * month_from_march + 2) / 5 + day - 1;
    const int day_of_era = year_of_era * 365 + year_of_era / 4 - year_of_era / 100 + day_of_year;
    return era * SUN_DAYS_PER_ERA + day_of_era - SUN_DAYS_BEFORE_1970;
}

int32_t lights_sun_set(const int32_t day, const int32_t latitude, const int32_t longitude) {
    const double solar_day = (double)(day - SUN_J2000_UNIX_DAY) - (double)longitude / SUN_HUNDREDTHS / SUN_FULL_TURN;
    const double anomaly = sun_radians(sun_turn(SUN_ANOMALY_AT_J2000 + SUN_ANOMALY_PER_DAY * solar_day));
    const double center = 1.9148 * sin(anomaly) + 0.02 * sin(2 * anomaly) + 0.0003 * sin(3 * anomaly);
    const double ecliptic =
        sun_radians(sun_turn(anomaly * SUN_HALF_TURN / SUN_PI + center + SUN_HALF_TURN + SUN_PERIHELION));
    const double transit = SUN_J2000 + solar_day + 0.0053 * sin(anomaly) - 0.0069 * sin(2 * ecliptic);
    const double declination = asin(sin(ecliptic) * sin(sun_radians(SUN_TILT)));
    const double place = sun_radians((double)latitude / SUN_HUNDREDTHS);
    const double hour_angle =
        (sin(sun_radians(SUN_HORIZON)) - sin(place) * sin(declination)) / (cos(place) * cos(declination));
    if (hour_angle < -1 || hour_angle > 1) return LIGHTS_SUN_NONE;
    const double set = transit + acos(hour_angle) / (2 * SUN_PI);
    return (int32_t)lround((set - ((double)day + SUN_UNIX_EPOCH_JD)) * SUN_MINUTES_PER_DAY);
}
