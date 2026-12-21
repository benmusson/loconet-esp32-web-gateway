/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef THROTTLE_H
#define THROTTLE_H

#include <stdbool.h>
#include <stdint.h>

#include "loconet.h"

#define THROTTLE_CAPACITY 8
#define THROTTLE_ADDRESS_MAX 9999
#define THROTTLE_FUNCTION_COUNT 29
#define THROTTLE_STEP_TIMEOUT_MS 2000
#define THROTTLE_KEEPALIVE_MS 60000
#define THROTTLE_OUTBOX_SIZE 8

typedef enum ThrottleState {
    THROTTLE_REQUESTING = 0,
    THROTTLE_CLAIMING,
    THROTTLE_IN_USE,
    THROTTLE_FAILED,
    THROTTLE_LOST,
    THROTTLE_RELEASED,
} ThrottleState;

typedef enum ThrottleError {
    THROTTLE_ERROR_NONE = 0,
    THROTTLE_ERROR_NO_FREE_SLOT,
    THROTTLE_ERROR_IN_USE,
    THROTTLE_ERROR_REFUSED,
    THROTTLE_ERROR_TIMEOUT,
    THROTTLE_ERROR_SEND_FAILED,
} ThrottleError;

/** @brief Where an acquire stands: which answer the throttle waits for. */
typedef enum ThrottleStep {
    THROTTLE_STEP_NONE = 0,
    THROTTLE_STEP_FIND_SLOT,
    THROTTLE_STEP_MARK_IN_USE,
    THROTTLE_STEP_WRITE_ID,
} ThrottleStep;

typedef struct Throttle {
    bool active;
    uint16_t address;
    bool steal;
    ThrottleState state;
    ThrottleError error;
    ThrottleStep step;
    /** @brief The loco's slot as last read. Slot 0 until the command station answers. */
    LocoNetMessageSlotData slot;
    uint8_t speed;
    bool emergency_stop;
    LocoNetDirection direction;
    uint32_t functions;
    /** @brief The step timeout while acquiring, the next keepalive while in use. */
    int64_t deadline_ms;
} Throttle;

typedef struct ThrottleTable {
    Throttle throttles[THROTTLE_CAPACITY];
    uint16_t throttle_id;
} ThrottleTable;

typedef struct ThrottleOutbox {
    LocoNetMessageRaw messages[THROTTLE_OUTBOX_SIZE];
    uint8_t count;
} ThrottleOutbox;

typedef struct ThrottleDrive {
    bool set_speed;
    uint8_t speed;
    bool set_direction;
    LocoNetDirection direction;
    bool emergency_stop;
    uint32_t function_mask;
    uint32_t functions;
} ThrottleDrive;

typedef enum ThrottleAcquireResult {
    THROTTLE_ACQUIRE_STARTED = 0,
    THROTTLE_ACQUIRE_HELD,
    THROTTLE_ACQUIRE_FULL,
} ThrottleAcquireResult;

typedef enum ThrottleDriveResult {
    THROTTLE_DRIVE_SENT = 0,
    THROTTLE_DRIVE_NOT_IN_USE,
    THROTTLE_DRIVE_NO_DCC_ADDRESS,
} ThrottleDriveResult;

/** @brief One bit per index into ThrottleTable::throttles. */
typedef uint8_t ThrottleChanges;

void throttle_table_init(ThrottleTable *table, uint16_t throttle_id);

Throttle *throttle_find(ThrottleTable *table, uint16_t address);

/** @brief Whether the throttle is still asking for or claiming its slot. */
bool throttle_acquiring(const Throttle *throttle);

/**
 * @brief Start acquiring a loco, or restart a throttle that failed or was lost.
 * @return THROTTLE_ACQUIRE_HELD, with @p out set and nothing sent, when the loco is already held or being acquired.
 */
ThrottleAcquireResult throttle_acquire(
    ThrottleTable *table,
    uint16_t address,
    bool steal,
    int64_t now_ms,
    ThrottleOutbox *outbox,
    Throttle **out
);

ThrottleDriveResult throttle_drive(Throttle *throttle, const ThrottleDrive *drive, ThrottleOutbox *outbox);

/** @brief Stop the loco, hand its slot back as common, and free the throttle. */
void throttle_release(Throttle *throttle, ThrottleOutbox *outbox);

ThrottleChanges throttle_table_message(
    ThrottleTable *table,
    const LocoNetMessageRaw *message,
    int64_t now_ms,
    ThrottleOutbox *outbox
);

ThrottleChanges throttle_table_transmitted(
    ThrottleTable *table,
    const LocoNetMessageRaw *message,
    LocoNetTransmitResult result,
    int64_t now_ms
);

ThrottleChanges throttle_table_tick(ThrottleTable *table, int64_t now_ms, ThrottleOutbox *outbox);

#endif
