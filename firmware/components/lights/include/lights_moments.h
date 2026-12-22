/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file lights_moments.h
 * @brief The village's moments: Dusk, Lights out, Night life and House party, and each building's own times. A step
 *        reads the clock and the sky and says which houses change; it never touches the board.
 */

#ifndef LIGHTS_MOMENTS_H
#define LIGHTS_MOMENTS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "lights_config.h"

#define LIGHTS_MOMENTS_NO_TIME (-1)
#define LIGHTS_MOMENTS_NO_CLOUD (-1)
#define LIGHTS_MINUTES_PER_DAY 1440
#define LIGHTS_CHANGE_LIMIT (LIGHTS_HOUSE_LIMIT * 2)

/** @brief The clocks and the sky for one step. */
typedef struct LightsMomentsClock {
    /** @brief The gateway's uptime. */
    int64_t now_ms;
    /** @brief The wall clock is set; without it only visits end. */
    bool known;
    /** @brief The local date, in days since 1970-01-01. */
    int32_t day;
    /** @brief The local minute of the day. */
    int16_t minute;
    /** @brief Today's local sunset minute, or LIGHTS_MOMENTS_NO_TIME. */
    int16_t sunset;
    /** @brief Percent cloud cover at dusk, or LIGHTS_MOMENTS_NO_CLOUD. */
    int8_t cloud_cover;
} LightsMomentsClock;

typedef enum LightsChangeKind {
    LIGHTS_CHANGE_ON = 0,
    LIGHTS_CHANGE_OFF,
    LIGHTS_CHANGE_PARTY,
    LIGHTS_CHANGE_PARTY_END,
} LightsChangeKind;

/** @brief One house to change, and the moment that changes it. */
typedef struct LightsChange {
    uint8_t house;
    LightsChangeKind kind;
    ApiLightsMoment moment;
} LightsChange;

typedef struct LightsChanges {
    LightsChange items[LIGHTS_CHANGE_LIMIT];
    size_t count;
} LightsChanges;

/** @brief A house lit for a while by Night life or a party, and how it was before. */
typedef struct LightsVisit {
    bool active;
    ApiLightsMoment moment;
    int64_t until_ms;
    bool was_on;
} LightsVisit;

/** @brief Dusk or Lights out going through the houses one at a time, by building. */
typedef struct LightsSequence {
    bool running;
    ApiLightsMoment moment;
    uint16_t order[LIGHTS_HOUSE_LIMIT];
    uint8_t count;
    uint8_t next;
    int64_t step_ms;
} LightsSequence;

typedef struct LightsMoments {
    uint32_t random;
    bool settled;
    int16_t last_minute;
    int32_t dusk_day;
    LightsSequence sequence;
    LightsVisit visits[LIGHTS_HOUSE_LIMIT];
    int64_t night_life_ms;
    int64_t party_ms;
} LightsMoments;

/** @brief Nothing running; the first step with a known clock settles every house to its times. */
void lights_moments_init(LightsMoments *moments, uint32_t seed);

/** @brief A random number below @p below, which is above 0. */
uint32_t lights_moments_random(LightsMoments *moments, uint32_t below);

/** @brief The local minute Dusk starts today, weather included, or LIGHTS_MOMENTS_NO_TIME. */
int16_t lights_moments_dusk(const LightsConfig *config, const LightsMomentsClock *clock);

/** @brief The moment changing houses now. False when none is. */
bool lights_moments_now(const LightsMoments *moments, ApiLightsMoment *out);

/**
 * @brief What changes now.
 * @param house_on Each house's switch before the step.
 * @param out Receives the changes in order.
 */
void lights_moments_step(
    LightsMoments *moments,
    const LightsConfig *config,
    const LightsMomentsClock *clock,
    const bool house_on[],
    LightsChanges *out
);

/** @brief Start a party in house @p house now, for the house party's length. */
void lights_moments_party(
    LightsMoments *moments,
    const LightsConfig *config,
    uint8_t house,
    bool on,
    int64_t now_ms,
    LightsChanges *out
);

/** @brief House @p house was switched by hand: its visit ends. True when that ended a party. */
bool lights_moments_manual(LightsMoments *moments, uint8_t house);

/** @brief The houses are now @p after: visits follow their buildings. */
void lights_moments_rehouse(LightsMoments *moments, const LightsConfig *before, const LightsConfig *after);

#endif
