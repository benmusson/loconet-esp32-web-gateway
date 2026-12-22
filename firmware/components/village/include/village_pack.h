/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef VILLAGE_PACK_H
#define VILLAGE_PACK_H

#include "cJSON.h"

/** @brief Turn each object in the layout's lists into an array of its values in a fixed order, to save room. */
void village_pack(cJSON *json);

/** @brief Turn the arrays village_pack() made back into objects. A null value is left out, so it takes its default. */
void village_unpack(cJSON *json);

#endif
