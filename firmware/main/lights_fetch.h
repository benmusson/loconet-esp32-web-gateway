/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_FETCH_H
#define LIGHTS_FETCH_H

#include <stddef.h>

#include "esp_err.h"

/** @brief GET http://@p address@p path into @p body, NUL-terminated and cut to fit @p size. Waits up to 3 s at a step.
 */
esp_err_t lights_fetch(const char *address, const char *path, char *body, size_t size);

/**
 * @brief GET an http @p url on the internet into @p body like lights_fetch, waiting up to 2 s at a step, so it holds up
 *        the board's messages no longer than a slow reply from the board itself would.
 */
esp_err_t lights_fetch_url(const char *url, char *body, size_t size);

#endif
