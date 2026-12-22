/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_MOMENTS_PRIVATE_H
#define LIGHTS_MOMENTS_PRIVATE_H

#include "lights_moments.h"

#define MOMENTS_MS_PER_MINUTE 60000

/** @brief One step's view: the clocks, today's dusk and each house's switch as the step has left it. */
typedef struct MomentsStep {
    LightsMoments *moments;
    const LightsConfig *config;
    const LightsMomentsClock *clock;
    int16_t dusk;
    bool on[LIGHTS_HOUSE_LIMIT];
    LightsChanges *out;
} MomentsStep;

/** @brief The minute of the day of a time as HH:MM. */
int16_t moments_minute(const char *text);

bool moments_in_window(int16_t minute, int16_t start, int16_t stop);

/** @brief Add a change unless the house already shows it. */
void moments_emit(MomentsStep *step, uint8_t house, LightsChangeKind kind, ApiLightsMoment moment);

/** @brief End every visit whose time is up. */
void moments_end_visits(MomentsStep *step);

/** @brief End the visit of house @p house early, and its party with it. */
void moments_end_visit(MomentsStep *step, uint8_t house);

void moments_end_parties(MomentsStep *step);

/** @brief Start a night-life visit or a party now and then, while their time of day lasts. */
void moments_chances(MomentsStep *step);

#endif
