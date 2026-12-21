/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "layout.h"
#include "messages.h"
#include "test.h"

static Layout layout;

static void power_messages_set_the_power_state(void) {
    layout_init(&layout);
    const LocoNetMessageRaw on = message_power_on();
    const LayoutChanges changes = layout_apply(&layout, &on, 10);
    TEST_ASSERT(changes.count == 1 && changes.items[0].kind == LAYOUT_CHANGE_POWER);
    TEST_ASSERT(layout.power.state == LAYOUT_POWER_ON && layout.power.updated_ms == 10);
    LocoNetMessageRaw idle;
    loconet_message_idle_encode(&idle);
    layout_apply(&layout, &idle, 20);
    TEST_ASSERT(layout.power.state == LAYOUT_POWER_EMERGENCY_STOP);
    LocoNetMessageRaw off;
    loconet_message_power_off_encode(&off);
    layout_apply(&layout, &off, 30);
    TEST_ASSERT(layout.power.state == LAYOUT_POWER_OFF && layout.power.updated_ms == 30);
}

static void switches_are_kept_in_address_order(void) {
    layout_init(&layout);
    const uint16_t addresses[] = {300, 7, 2048, 7};
    for (int i = 0; i < 4; i++) {
        const LocoNetMessageRaw request = message_switch_request(addresses[i], LOCONET_SWITCH_DIRECTION_THROWN);
        layout_apply(&layout, &request, i);
    }
    TEST_ASSERT(layout.switch_count == 3);
    TEST_ASSERT(layout.switches[0].address == 7 && layout.switches[0].updated_ms == 3);
    TEST_ASSERT(layout.switches[1].address == 300 && layout.switches[2].address == 2048);
    TEST_ASSERT(layout_switch(&layout, 300) == &layout.switches[1] && layout_switch(&layout, 5) == NULL);
}

static void a_full_switch_table_ignores_new_addresses(void) {
    layout_init(&layout);
    for (uint16_t address = 1; address <= LAYOUT_SWITCH_CAPACITY + 1; address++) {
        const LocoNetMessageRaw request = message_switch_request(address, LOCONET_SWITCH_DIRECTION_CLOSED);
        layout_apply(&layout, &request, 0);
    }
    TEST_ASSERT(layout.switch_count == LAYOUT_SWITCH_CAPACITY);
    TEST_ASSERT(layout_switch(&layout, LAYOUT_SWITCH_CAPACITY + 1) == NULL);
}

static void a_switch_ack_sets_the_direction_too(void) {
    layout_init(&layout);
    const LocoNetMessageSwitchRequest request = {.address = 12, .direction = LOCONET_SWITCH_DIRECTION_THROWN};
    LocoNetMessageRaw ack;
    loconet_message_switch_ack_encode(&request, &ack);
    layout_apply(&layout, &ack, 5);
    TEST_ASSERT(layout.switch_count == 1 && layout.switches[0].direction == LOCONET_SWITCH_DIRECTION_THROWN);
}

static void an_output_report_with_one_line_on_sets_the_direction(void) {
    layout_init(&layout);
    const LocoNetMessageSwitchOutputReport thrown = {
        .address = 12,
        .closed = LOCONET_SWITCH_OUTPUT_OFF,
        .thrown = LOCONET_SWITCH_OUTPUT_ON,
    };
    LocoNetMessageRaw message;
    loconet_message_switch_output_report_encode(&thrown, &message);
    layout_apply(&layout, &message, 0);
    TEST_ASSERT(layout_switch(&layout, 12)->direction == LOCONET_SWITCH_DIRECTION_THROWN);
    const LocoNetMessageSwitchOutputReport both = {
        .address = 13,
        .closed = LOCONET_SWITCH_OUTPUT_ON,
        .thrown = LOCONET_SWITCH_OUTPUT_ON,
    };
    loconet_message_switch_output_report_encode(&both, &message);
    TEST_ASSERT(layout_apply(&layout, &message, 0).count == 0);
}

static void sensors_are_keyed_by_address_and_source(void) {
    layout_init(&layout);
    const LocoNetMessageInputReport reports[] = {
        {.address = 5, .source = LOCONET_INPUT_SOURCE_SWITCH, .state = LOCONET_INPUT_STATE_ON},
        {.address = 5, .source = LOCONET_INPUT_SOURCE_AUX, .state = LOCONET_INPUT_STATE_ON},
        {.address = 5, .source = LOCONET_INPUT_SOURCE_SWITCH, .state = LOCONET_INPUT_STATE_OFF},
    };
    for (int i = 0; i < 3; i++) {
        LocoNetMessageRaw message;
        loconet_message_input_report_encode(&reports[i], &message);
        layout_apply(&layout, &message, i);
    }
    TEST_ASSERT(layout.sensor_count == 2);
    TEST_ASSERT(layout.sensors[0].source == LOCONET_INPUT_SOURCE_AUX);
    TEST_ASSERT(layout.sensors[1].source == LOCONET_INPUT_SOURCE_SWITCH);
    TEST_ASSERT(layout.sensors[1].state == LOCONET_INPUT_STATE_OFF);
}

static void a_slot_read_stores_the_slot_and_track_power(void) {
    layout_init(&layout);
    const LocoNetTrackStatus stopped = {.power = true, .running = false};
    const LocoNetMessageSlotData data = {.slot = 3, .address = 1234, .track = stopped};
    const LocoNetMessageRaw read = message_slot_read(&data);
    const LayoutChanges changes = layout_apply(&layout, &read, 50);
    TEST_ASSERT(changes.count == 2);
    TEST_ASSERT(changes.items[0].kind == LAYOUT_CHANGE_SLOT && changes.items[1].kind == LAYOUT_CHANGE_POWER);
    TEST_ASSERT(layout.power.state == LAYOUT_POWER_EMERGENCY_STOP);
    const LayoutSlot *const slot = layout_slot(&layout, 3);
    TEST_ASSERT(slot && slot->data.address == 1234 && !slot->f9_f12_seen);
}

static void loco_messages_update_known_slots_only(void) {
    layout_init(&layout);
    const LocoNetMessageLocoSpeed speed = {.slot = 4, .speed = 40};
    LocoNetMessageRaw message;
    loconet_message_loco_speed_encode(&speed, &message);
    TEST_ASSERT(layout_apply(&layout, &message, 0).count == 0);
    const LocoNetMessageSlotData data = message_free_slot(4, 3);
    const LocoNetMessageRaw read = message_slot_read(&data);
    layout_apply(&layout, &read, 0);
    TEST_ASSERT(layout_apply(&layout, &message, 0).count == 1);
    TEST_ASSERT(layout_slot(&layout, 4)->data.speed == 40);
}

static void f9_to_f12_survive_a_slot_read(void) {
    layout_init(&layout);
    const LocoNetMessageSlotData data = message_free_slot(6, 3);
    const LocoNetMessageRaw read = message_slot_read(&data);
    layout_apply(&layout, &read, 0);
    const LocoNetMessageLocoF912 f912 = {.slot = 6, .functions = LOCONET_FUNCTION(10)};
    LocoNetMessageRaw message;
    loconet_message_loco_f912_encode(&f912, &message);
    layout_apply(&layout, &message, 0);
    layout_apply(&layout, &read, 0);
    const LayoutSlot *const slot = layout_slot(&layout, 6);
    TEST_ASSERT(slot->f9_f12_seen && (slot->data.functions & LOCONET_FUNCTION(10)));
}

static const Test tests[] = {
    {"power messages set the power state", power_messages_set_the_power_state},
    {"switches are kept in address order", switches_are_kept_in_address_order},
    {"a full switch table ignores new addresses", a_full_switch_table_ignores_new_addresses},
    {"a switch ack sets the direction too", a_switch_ack_sets_the_direction_too},
    {"an output report with one line on sets the direction", an_output_report_with_one_line_on_sets_the_direction},
    {"sensors are keyed by address and source", sensors_are_keyed_by_address_and_source},
    {"a slot read stores the slot and track power", a_slot_read_stores_the_slot_and_track_power},
    {"loco messages update known slots only", loco_messages_update_known_slots_only},
    {"F9 to F12 survive a slot read", f9_to_f12_survive_a_slot_read},
};

const TestSuite layout_tests = {"layout", tests, TEST_COUNT(tests)};
