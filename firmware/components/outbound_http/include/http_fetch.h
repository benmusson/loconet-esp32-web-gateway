/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef HTTP_FETCH_H
#define HTTP_FETCH_H

#include <stddef.h>

#include "esp_err.h"

/** @brief GET http://@p address@p path into @p body, NUL-terminated and cut to fit @p size. Waits up to 3 s at a step.
 */
esp_err_t http_fetch(const char *address, const char *path, char *body, size_t size);

/**
 * @brief GET an http @p url on the internet into @p body like http_fetch, waiting up to 2 s at a step, so it holds up
 *        the board's messages no longer than a slow reply from the board itself would.
 */
esp_err_t http_fetch_url(const char *url, char *body, size_t size);

#endif
