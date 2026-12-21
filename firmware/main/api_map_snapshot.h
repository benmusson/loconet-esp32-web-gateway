/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_MAP_SNAPSHOT_H
#define API_MAP_SNAPSHOT_H

#include "api_map_layout.h"
#include "api_map_packet.h"
#include "api_map_throttle.h"
#include "api_types.h"
#include "gateway_state.h"
#include "status.h"

/** @brief Where each list in a snapshot has got to while it is encoded. */
typedef struct ApiMapSnapshotCursors {
    ApiMapLayoutCursor slots;
    ApiMapLayoutCursor switches;
    ApiMapLayoutCursor sensors;
    ApiMapThrottleCursor throttles;
    ApiMapPacketCursor packets;
} ApiMapSnapshotCursors;

/** @brief The first message on /api/events. @p state, @p status and @p cursors must outlive @p out. */
void api_map_snapshot(
    const GatewayState *state,
    const Status *status,
    int64_t ts_ms,
    ApiMapSnapshotCursors *cursors,
    ApiSnapshot *out
);

#endif
