/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "heap_watch.h"

#include <stdbool.h>

void *__real_malloc(size_t size);
void *__real_calloc(size_t count, size_t size);
void *__real_realloc(void *pointer, size_t size);

static bool heap_watching;
static size_t heap_calls;

void heap_watch_start(void) {
    heap_calls = 0;
    heap_watching = true;
}

size_t heap_watch_stop(void) {
    heap_watching = false;
    return heap_calls;
}

static void heap_watch_count(void) {
    if (heap_watching) heap_calls++;
}

void *__wrap_malloc(const size_t size) {
    heap_watch_count();
    return __real_malloc(size);
}

void *__wrap_calloc(const size_t count, const size_t size) {
    heap_watch_count();
    return __real_calloc(count, size);
}

void *__wrap_realloc(void *const pointer, const size_t size) {
    heap_watch_count();
    return __real_realloc(pointer, size);
}
