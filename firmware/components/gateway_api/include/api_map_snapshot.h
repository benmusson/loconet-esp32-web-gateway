/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_MAP_SNAPSHOT_H
#define API_MAP_SNAPSHOT_H

#include <stddef.h>

#include "api_map_layout.h"
#include "api_map_lock.h"
#include "api_map_packet.h"
#include "api_map_throttle.h"
#include "api_types.h"
#include "gateway_state.h"

/** @brief Where each list in a snapshot has got to while it is encoded. */
typedef struct ApiMapSnapshotCursors {
    ApiMapLayoutCursor slots;
    ApiMapLayoutCursor switches;
    ApiMapLayoutCursor sensors;
    ApiMapThrottleCursor throttles;
    ApiMapPacketCursor packets;
} ApiMapSnapshotCursors;

/**
 * @brief Where the first message on /api/events comes from. Each table is read an entry at a time under @c lock, and
 *        power and the train each under one hold of it, so the snapshot isn't one instant; the events that follow it
 *        correct anything that changed while it was sent.
 */
typedef struct ApiMapSnapshotSource {
    const GatewayState *state;
    const ApiMapLock *lock;
    int64_t ts_ms;
    void (*status)(ApiStatus *out);
    void (*lights)(ApiLightsStatus *out);
    /** @brief Room for one piece at a time: the status, the train or the lights. */
    void *(*allocate)(size_t size);
    void (*release)(void *block);
} ApiMapSnapshotSource;

/** @brief Write the snapshot @p source, an ApiMapSnapshotSource, describes, a piece at a time; false when out of
 * memory. */
bool api_map_snapshot_write(const void *source, ApiCodecWriter *writer);

#endif
