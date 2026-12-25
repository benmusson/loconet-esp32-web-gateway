/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef ARRAY_COUNT_H
#define ARRAY_COUNT_H

/** @brief How many items the array @p array holds. Only for arrays, not pointers. */
#define ARRAY_COUNT(array) (sizeof(array) / sizeof((array)[0]))

#endif
