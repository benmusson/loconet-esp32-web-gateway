/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_TRAIN_H
#define GATEWAY_TRAIN_H

#include "gateway_state.h"

/** @brief Pass sensor changes to the train. Call with the gateway locked. */
void gateway_train_sensors(GatewayState *state, const LayoutChanges *changes, int64_t now_ms);

/** @brief Advance the train and send what it asks for. Call with the gateway locked. */
void gateway_train_tick(GatewayState *state, int64_t now_ms);

/** @brief Act on what a train call returned. Call with the gateway locked. */
void gateway_train_apply(GatewayState *state, TrainOutput output);

#endif
