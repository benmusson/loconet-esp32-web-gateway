/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_FETCH_H
#define LIGHTS_FETCH_H

#include <stddef.h>

#include "esp_err.h"

/** @brief GET http://@p address@p path into @p body, NUL-terminated and cut to fit @p size. */
esp_err_t lights_fetch(const char *address, const char *path, char *body, size_t size);

/** @brief GET an https @p url, checking its certificate against the bundle, into @p body like lights_fetch. */
esp_err_t lights_fetch_secure(const char *url, char *body, size_t size);

#endif
