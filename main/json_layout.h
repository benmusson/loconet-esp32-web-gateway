/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef JSON_LAYOUT_H
#define JSON_LAYOUT_H

#include "cJSON.h"
#include "layout.h"

cJSON *json_power(const LayoutPower *power);

cJSON *json_slot(const LayoutSlot *slot);

cJSON *json_switch(const LayoutSwitch *switch_);

cJSON *json_sensor(const LayoutSensor *sensor);

cJSON *json_slots(const Layout *layout);

cJSON *json_switches(const Layout *layout);

cJSON *json_sensors(const Layout *layout);

const char *json_direction_name(LocoNetDirection direction);

const char *json_slot_activity_name(LocoNetSlotActivity activity);

const char *json_speed_steps_name(LocoNetSpeedSteps speed_steps);

const char *json_switch_direction_name(LocoNetSwitchDirection direction);

#endif
