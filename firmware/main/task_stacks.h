/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TASK_STACKS_H
#define TASK_STACKS_H

#include <stddef.h>

#define TASK_STACK_GATEWAY 7168
#define TASK_STACK_LIGHTS 5120
#define TASK_STACK_LEDS 3072
#define TASK_STACK_WEATHER 4096

/** @brief The stack a task was given, by its name, from the gateway's own tasks and ESP-IDF's settings; 0 when unknown.
 */
size_t task_stack_size(const char *name);

#endif
