/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LAYOUT_H
#define LAYOUT_H

#include <stdbool.h>
#include <stdint.h>

#include "loconet.h"

#define LAYOUT_NEVER (-1)
#define LAYOUT_SLOT_FIRST 1
#define LAYOUT_SLOT_LAST 119
#define LAYOUT_SWITCH_CAPACITY 256
#define LAYOUT_SENSOR_CAPACITY 256

typedef enum LayoutPowerState {
    LAYOUT_POWER_UNKNOWN = 0,
    LAYOUT_POWER_ON,
    LAYOUT_POWER_OFF,
    LAYOUT_POWER_EMERGENCY_STOP,
} LayoutPowerState;

typedef struct LayoutPower {
    LayoutPowerState state;
    int64_t updated_ms;
} LayoutPower;

typedef struct LayoutSlot {
    bool seen;
    bool f9_f12_seen;
    LocoNetMessageSlotData data;
    int64_t updated_ms;
} LayoutSlot;

typedef struct LayoutSwitch {
    uint16_t address;
    LocoNetSwitchDirection direction;
    int64_t updated_ms;
} LayoutSwitch;

/** @brief A sensor as last reported, its source a LocoNetInputSource and its state a LocoNetInputState, kept small. */
typedef struct LayoutSensor {
    int64_t updated_ms;
    uint16_t address;
    uint8_t source;
    uint8_t state;
} LayoutSensor;

typedef struct Layout {
    LayoutPower power;
    LayoutSlot slots[LAYOUT_SLOT_LAST + 1];
    LayoutSwitch switches[LAYOUT_SWITCH_CAPACITY];
    uint16_t switch_count;
    LayoutSensor sensors[LAYOUT_SENSOR_CAPACITY];
    uint16_t sensor_count;
} Layout;

typedef enum LayoutChangeKind {
    LAYOUT_CHANGE_NONE = 0,
    LAYOUT_CHANGE_POWER,
    LAYOUT_CHANGE_SLOT,
    LAYOUT_CHANGE_SWITCH,
    LAYOUT_CHANGE_SENSOR,
} LayoutChangeKind;

typedef struct LayoutChange {
    LayoutChangeKind kind;
    union {
        const LayoutPower *power;
        const LayoutSlot *slot;
        const LayoutSwitch *switch_;
        const LayoutSensor *sensor;
    };
} LayoutChange;

#define LAYOUT_CHANGES_MAX 2

typedef struct LayoutChanges {
    LayoutChange items[LAYOUT_CHANGES_MAX];
    uint8_t count;
} LayoutChanges;

void layout_init(Layout *layout);

LayoutChanges layout_apply(Layout *layout, const LocoNetMessageRaw *message, int64_t now_ms);

const LayoutSlot *layout_slot(const Layout *layout, uint8_t slot);

const LayoutSwitch *layout_switch(const Layout *layout, uint16_t address);

#endif
