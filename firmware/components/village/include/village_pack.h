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

/** @brief A part of the layout that is packed, and the order of its values. */
typedef struct VillagePackType {
    const ApiCodecType *type;
    ApiCodecOrder order;
} VillagePackType;

/** @brief Every packed part, for checking that each name in an order is one of its type's fields. */
extern const VillagePackType village_pack_types[];

extern const size_t village_pack_type_count;

#endif
