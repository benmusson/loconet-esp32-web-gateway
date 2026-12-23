/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_MAP_LAYOUT_H
#define API_MAP_LAYOUT_H

#include <stddef.h>

#include "api_map_lock.h"
#include "api_types.h"
#include "layout.h"

/** @brief How far a list of switches or sensors has been encoded. */
typedef struct ApiMapLayoutCursor {
    const Layout *layout;
    const ApiMapLock *lock;
    size_t next;
} ApiMapLayoutCursor;

/** @brief A value the API sends as null when it is @p none, such as a time not known yet. */
void api_map_optional(int64_t value, int64_t none, bool *has, int64_t *out);

ApiDirection api_map_direction(LocoNetDirection direction);

LocoNetDirection api_map_loconet_direction(ApiDirection direction);

ApiSpeedSteps api_map_speed_steps(LocoNetSpeedSteps speed_steps);

ApiSlotStatusActivity api_map_activity(LocoNetSlotActivity activity);

LayoutPowerState api_map_power_request(ApiSetPowerBodyState state);

LocoNetSwitchDirection api_map_switch_request(ApiSwitchDirection direction);

ApiSwitchDirection api_map_switch_direction(LocoNetSwitchDirection direction);

void api_map_power(const LayoutPower *power, ApiPower *out);

void api_map_slot(const LayoutSlot *slot, ApiSlot *out);

void api_map_switch(const LayoutSwitch *switch_, ApiSwitch *out);

void api_map_sensor(const LayoutSensor *sensor, ApiSensor *out);

/** @brief The slots seen on the bus, each read under @p lock, encoded from @p cursor, which must outlive the list. */
ApiSlotList api_map_slots(ApiMapLayoutCursor *cursor, const Layout *layout, const ApiMapLock *lock);

ApiSwitchList api_map_switches(ApiMapLayoutCursor *cursor, const Layout *layout, const ApiMapLock *lock);

ApiSensorList api_map_sensors(ApiMapLayoutCursor *cursor, const Layout *layout, const ApiMapLock *lock);

#endif
