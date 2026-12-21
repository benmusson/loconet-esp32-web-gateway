/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "messages.h"
#include "test.h"
#include "throttle.h"

#define OUR_ID 0x1234
#define OTHER_ID 0x0042
#define LOCO 1234
#define SLOT 9

static ThrottleTable table;
static ThrottleOutbox outbox;

static void reset(void) {
    throttle_table_init(&table, OUR_ID);
    outbox = (ThrottleOutbox){.count = 0};
}

static uint8_t sent_opcode(const uint8_t index) {
    return index < outbox.count ? loconet_message_raw_opcode(&outbox.messages[index]) : 0;
}

static Throttle *start(const bool steal) {
    Throttle *throttle;
    throttle_acquire(&table, LOCO, steal, 0, &outbox, &throttle);
    outbox = (ThrottleOutbox){.count = 0};
    return throttle;
}

static void answer_slot(const LocoNetMessageSlotData *const data, const int64_t now_ms) {
    const LocoNetMessageRaw read = message_slot_read(data);
    throttle_table_message(&table, &read, now_ms, &outbox);
}

static Throttle *in_use(void) {
    Throttle *const throttle = start(false);
    const LocoNetMessageSlotData free_slot = message_free_slot(SLOT, LOCO);
    answer_slot(&free_slot, 10);
    const LocoNetMessageSlotData marked = message_used_slot(SLOT, LOCO, 0);
    answer_slot(&marked, 20);
    throttle_table_transmitted(&table, &outbox.messages[1], LOCONET_TRANSMIT_OK, 30);
    outbox = (ThrottleOutbox){.count = 0};
    return throttle;
}

static void acquiring_asks_for_the_loco_address(void) {
    reset();
    Throttle *throttle;
    TEST_ASSERT(throttle_acquire(&table, LOCO, false, 0, &outbox, &throttle) == THROTTLE_ACQUIRE_STARTED);
    TEST_ASSERT(throttle->state == THROTTLE_REQUESTING && sent_opcode(0) == LOCONET_OPC_LOCO_ADR);
}

static void a_free_slot_is_marked_in_use_then_written(void) {
    reset();
    Throttle *const throttle = in_use();
    TEST_ASSERT(throttle->state == THROTTLE_IN_USE && throttle->slot.slot == SLOT);
    TEST_ASSERT(throttle->slot.throttle_id == OUR_ID);
    TEST_ASSERT(throttle->deadline_ms == 30 + THROTTLE_KEEPALIVE_MS);
}

static void the_claim_sends_a_null_move_and_a_slot_write(void) {
    reset();
    start(false);
    const LocoNetMessageSlotData free_slot = message_free_slot(SLOT, LOCO);
    answer_slot(&free_slot, 10);
    TEST_ASSERT(sent_opcode(0) == LOCONET_OPC_MOVE_SLOTS);
    const LocoNetMessageSlotData marked = message_used_slot(SLOT, LOCO, 0);
    answer_slot(&marked, 20);
    TEST_ASSERT(sent_opcode(1) == LOCONET_OPC_WR_SL_DATA);
}

static void a_loco_in_use_elsewhere_fails_without_steal(void) {
    reset();
    Throttle *const throttle = start(false);
    const LocoNetMessageSlotData data = message_used_slot(SLOT, LOCO, OTHER_ID);
    answer_slot(&data, 10);
    TEST_ASSERT(throttle->state == THROTTLE_FAILED && throttle->error == THROTTLE_ERROR_IN_USE);
    TEST_ASSERT(outbox.count == 0);
}

static void steal_takes_over_a_loco_in_use(void) {
    reset();
    Throttle *const throttle = start(true);
    const LocoNetMessageSlotData data = message_used_slot(SLOT, LOCO, OTHER_ID);
    answer_slot(&data, 10);
    TEST_ASSERT(throttle->state == THROTTLE_CLAIMING && sent_opcode(0) == LOCONET_OPC_WR_SL_DATA);
}

static void a_rejected_loco_address_means_no_free_slot(void) {
    reset();
    Throttle *const throttle = start(false);
    const LocoNetMessageRaw ack = message_long_ack(LOCONET_OPC_LOCO_ADR, 0);
    throttle_table_message(&table, &ack, 10, &outbox);
    TEST_ASSERT(throttle->state == THROTTLE_FAILED && throttle->error == THROTTLE_ERROR_NO_FREE_SLOT);
}

static void no_answer_times_out(void) {
    reset();
    Throttle *const throttle = start(false);
    TEST_ASSERT(throttle_table_tick(&table, THROTTLE_STEP_TIMEOUT_MS - 1, &outbox) == 0);
    TEST_ASSERT(throttle_table_tick(&table, THROTTLE_STEP_TIMEOUT_MS, &outbox) == 1);
    TEST_ASSERT(throttle->state == THROTTLE_FAILED && throttle->error == THROTTLE_ERROR_TIMEOUT);
}

static void a_failed_send_fails_the_throttle(void) {
    reset();
    Throttle *throttle;
    throttle_acquire(&table, LOCO, false, 0, &outbox, &throttle);
    throttle_table_transmitted(&table, &outbox.messages[0], LOCONET_TRANSMIT_NO_ECHO, 5);
    TEST_ASSERT(throttle->state == THROTTLE_FAILED && throttle->error == THROTTLE_ERROR_SEND_FAILED);
}

static void acquiring_a_held_loco_changes_nothing(void) {
    reset();
    Throttle *const first = start(false);
    Throttle *again;
    TEST_ASSERT(throttle_acquire(&table, LOCO, false, 0, &outbox, &again) == THROTTLE_ACQUIRE_HELD);
    TEST_ASSERT(again == first && outbox.count == 0);
}

static void the_table_holds_a_fixed_number_of_throttles(void) {
    reset();
    Throttle *throttle;
    for (uint16_t address = 1; address <= THROTTLE_CAPACITY; address++) {
        throttle_acquire(&table, address, false, 0, &outbox, &throttle);
        outbox = (ThrottleOutbox){.count = 0};
    }
    TEST_ASSERT(throttle_acquire(&table, 99, false, 0, &outbox, &throttle) == THROTTLE_ACQUIRE_FULL);
}

static void speed_is_sent_one_above_the_api_speed(void) {
    reset();
    Throttle *const throttle = in_use();
    const ThrottleDrive drive = {.set_speed = true, .speed = 10};
    TEST_ASSERT(throttle_drive(throttle, &drive, &outbox) == THROTTLE_DRIVE_SENT);
    TEST_ASSERT(outbox.count == 1 && sent_opcode(0) == LOCONET_OPC_LOCO_SPD);
    LocoNetMessageLocoSpeed speed;
    loconet_message_loco_speed_decode(&outbox.messages[0], &speed);
    TEST_ASSERT(speed.slot == SLOT && speed.speed == 11);
}

static void emergency_stop_wins_over_speed(void) {
    reset();
    Throttle *const throttle = in_use();
    const ThrottleDrive drive = {.set_speed = true, .speed = 50, .emergency_stop = true};
    throttle_drive(throttle, &drive, &outbox);
    LocoNetMessageLocoSpeed speed;
    loconet_message_loco_speed_decode(&outbox.messages[0], &speed);
    TEST_ASSERT(speed.speed == LOCONET_SPEED_EMERGENCY_STOP && throttle->emergency_stop && throttle->speed == 0);
}

static void direction_goes_out_before_speed(void) {
    reset();
    Throttle *const throttle = in_use();
    const ThrottleDrive drive = {
        .set_speed = true,
        .speed = 5,
        .set_direction = true,
        .direction = LOCONET_DIRECTION_REVERSE,
    };
    throttle_drive(throttle, &drive, &outbox);
    TEST_ASSERT(outbox.count == 2 && sent_opcode(0) == LOCONET_OPC_LOCO_DIRF && sent_opcode(1) == LOCONET_OPC_LOCO_SPD);
}

static void each_changed_function_group_is_sent_once(void) {
    reset();
    Throttle *const throttle = in_use();
    const ThrottleDrive drive = {
        .function_mask = LOCONET_FUNCTION(1) | LOCONET_FUNCTION(6) | LOCONET_FUNCTION(10) | LOCONET_FUNCTION(27),
        .functions = LOCONET_FUNCTION(1) | LOCONET_FUNCTION(6) | LOCONET_FUNCTION(10) | LOCONET_FUNCTION(27),
    };
    throttle_drive(throttle, &drive, &outbox);
    TEST_ASSERT(outbox.count == 4);
    TEST_ASSERT(sent_opcode(0) == LOCONET_OPC_LOCO_DIRF && sent_opcode(1) == LOCONET_OPC_LOCO_SND);
    TEST_ASSERT(sent_opcode(2) == LOCONET_OPC_IMM_PACKET && sent_opcode(3) == LOCONET_OPC_IMM_PACKET);
    outbox = (ThrottleOutbox){.count = 0};
    throttle_drive(throttle, &drive, &outbox);
    TEST_ASSERT(outbox.count == 0);
}

static void the_analog_loco_has_no_dcc_functions(void) {
    reset();
    Throttle *const throttle = in_use();
    throttle->address = 0;
    const ThrottleDrive drive = {.function_mask = LOCONET_FUNCTION(9), .functions = LOCONET_FUNCTION(9)};
    TEST_ASSERT(throttle_drive(throttle, &drive, &outbox) == THROTTLE_DRIVE_NO_DCC_ADDRESS);
}

static void a_throttle_not_in_use_cannot_drive(void) {
    reset();
    Throttle *const throttle = start(false);
    const ThrottleDrive drive = {.set_speed = true, .speed = 1};
    TEST_ASSERT(throttle_drive(throttle, &drive, &outbox) == THROTTLE_DRIVE_NOT_IN_USE);
}

static void release_stops_the_loco_and_frees_the_slot(void) {
    reset();
    Throttle *const throttle = in_use();
    throttle_release(throttle, &outbox);
    TEST_ASSERT(
        outbox.count == 2 && sent_opcode(0) == LOCONET_OPC_LOCO_SPD && sent_opcode(1) == LOCONET_OPC_SLOT_STAT1
    );
    LocoNetMessageSlotStatus status;
    loconet_message_slot_status_decode(&outbox.messages[1], &status);
    TEST_ASSERT(status.status.activity == LOCONET_SLOT_ACTIVITY_COMMON);
    TEST_ASSERT(throttle->state == THROTTLE_RELEASED && !throttle->active && throttle_find(&table, LOCO) == NULL);
}

static void another_loco_in_our_slot_means_lost(void) {
    reset();
    Throttle *const throttle = in_use();
    const LocoNetMessageSlotData data = message_used_slot(SLOT, 77, OUR_ID);
    answer_slot(&data, 40);
    TEST_ASSERT(throttle->state == THROTTLE_LOST);
}

static void speed_from_the_bus_is_followed(void) {
    reset();
    Throttle *const throttle = in_use();
    const LocoNetMessageLocoSpeed speed = {.slot = SLOT, .speed = 21};
    LocoNetMessageRaw message;
    loconet_message_loco_speed_encode(&speed, &message);
    throttle_table_message(&table, &message, 40, &outbox);
    TEST_ASSERT(throttle->speed == 20 && !throttle->emergency_stop);
}

static void a_held_loco_is_refreshed_every_minute(void) {
    reset();
    in_use();
    throttle_table_tick(&table, 30 + THROTTLE_KEEPALIVE_MS, &outbox);
    TEST_ASSERT(outbox.count == 1 && sent_opcode(0) == LOCONET_OPC_LOCO_SPD);
}

static const Test tests[] = {
    {"acquiring asks for the loco address", acquiring_asks_for_the_loco_address},
    {"a free slot is marked in use, then written", a_free_slot_is_marked_in_use_then_written},
    {"the claim sends a null move and a slot write", the_claim_sends_a_null_move_and_a_slot_write},
    {"a loco in use elsewhere fails without steal", a_loco_in_use_elsewhere_fails_without_steal},
    {"steal takes over a loco in use", steal_takes_over_a_loco_in_use},
    {"a rejected loco address means no free slot", a_rejected_loco_address_means_no_free_slot},
    {"no answer times out", no_answer_times_out},
    {"a failed send fails the throttle", a_failed_send_fails_the_throttle},
    {"acquiring a held loco changes nothing", acquiring_a_held_loco_changes_nothing},
    {"the table holds a fixed number of throttles", the_table_holds_a_fixed_number_of_throttles},
    {"speed is sent one above the API speed", speed_is_sent_one_above_the_api_speed},
    {"emergency stop wins over speed", emergency_stop_wins_over_speed},
    {"direction goes out before speed", direction_goes_out_before_speed},
    {"each changed function group is sent once", each_changed_function_group_is_sent_once},
    {"the analog loco has no DCC functions", the_analog_loco_has_no_dcc_functions},
    {"a throttle not in use cannot drive", a_throttle_not_in_use_cannot_drive},
    {"release stops the loco and frees the slot", release_stops_the_loco_and_frees_the_slot},
    {"another loco in our slot means lost", another_loco_in_our_slot_means_lost},
    {"speed from the bus is followed", speed_from_the_bus_is_followed},
    {"a held loco is refreshed every minute", a_held_loco_is_refreshed_every_minute},
};

const TestSuite throttle_tests = {"throttle", tests, TEST_COUNT(tests)};
