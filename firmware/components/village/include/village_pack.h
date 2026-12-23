/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef VILLAGE_PACK_H
#define VILLAGE_PACK_H

#include "api_types.h"

/**
 * @brief Which parts of a saved layout are kept as arrays of their values in a fixed order, to save room: each
 *        building with its lights, look and schedule, piece of scenery, piece of track and zone.
 * @param type The part's type.
 * @return The order of its values, or NULL to keep it an object.
 */
const ApiCodecOrder *village_pack(const ApiCodecType *type);

#endif
