/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file device.h
 * @brief Small facts about the running device, and a restart that lets a reply go out first.
 */

#ifndef DEVICE_H
#define DEVICE_H

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/** @brief Restart after @p delay_ms, so an HTTP reply sent now still reaches the client. */
void device_restart_after(uint32_t delay_ms);

/** @brief Why the device last started, such as "power_on", "panic" or "task_watchdog". */
const char *device_reset_reason(void);

/** @brief Milliseconds since the device started. */
int64_t device_uptime_ms(void);

#ifdef __cplusplus
}
#endif

#endif
