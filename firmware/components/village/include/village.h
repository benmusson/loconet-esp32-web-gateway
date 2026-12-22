/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef VILLAGE_H
#define VILLAGE_H

#include "api_types.h"

/** @brief The village layout in the API's own type: each building, where it stands and its lights. */
typedef ApiVillageConfig VillageConfig;

/** @brief The most buildings the schema allows. */
#define VILLAGE_BUILDING_LIMIT ((size_t)(sizeof(((VillageConfig *)0)->buildings) / sizeof(ApiVillageBuilding)))

/** @brief The most pieces of track the schema allows. */
#define VILLAGE_TRACK_SEGMENT_LIMIT ((size_t)(sizeof(((VillageConfig *)0)->track.segments) / sizeof(ApiTrackSegment)))

/** @brief The most pieces of scenery the schema allows. */
#define VILLAGE_SCENERY_LIMIT ((size_t)(sizeof(((VillageConfig *)0)->scenery) / sizeof(ApiVillageScenery)))

/** @brief The most learned zone positions the schema allows. */
#define VILLAGE_TRACK_ZONE_LIMIT ((size_t)(sizeof(((VillageConfig *)0)->track.zones) / sizeof(ApiTrackZone)))

void village_default_config(VillageConfig *out);

/** @brief What is wrong with a layout on its own, in words, or NULL. The lights are checked with the board. */
const char *village_config_problem(const VillageConfig *config);

#endif
