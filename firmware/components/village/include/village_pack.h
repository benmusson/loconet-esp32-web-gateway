/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef VILLAGE_PACK_H
#define VILLAGE_PACK_H

#include "cJSON.h"

/**
 * @brief One item of a layout's list as the array of its values in a fixed order, to save room: a building, piece of
 *        scenery, piece of track or zone. An item of any other list, or one that isn't an object, stays as it is.
 * @param list The list's name, such as "buildings".
 * @param item The item, which this takes.
 */
cJSON *village_pack_item(const char *list, cJSON *item);

/** @brief The object village_pack_item() made an array of. A null value is left out, so it takes its default. */
cJSON *village_unpack_item(const char *list, cJSON *item);

#endif
