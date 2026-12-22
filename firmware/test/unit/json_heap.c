/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_heap.h"

#include <stdlib.h>

#include "cJSON.h"

typedef struct JsonHeapBlock {
    size_t size;
    max_align_t align;
} JsonHeapBlock;

static size_t json_heap_now;
static size_t json_heap_most;

static void *json_heap_allocate(size_t size) {
    JsonHeapBlock *const block = malloc(sizeof(JsonHeapBlock) + size);
    if (!block) return NULL;
    block->size = size;
    json_heap_now += size;
    if (json_heap_now > json_heap_most) json_heap_most = json_heap_now;
    return block + 1;
}

static void json_heap_release(void *const pointer) {
    if (!pointer) return;
    JsonHeapBlock *const block = (JsonHeapBlock *)pointer - 1;
    json_heap_now -= block->size;
    free(block);
}

void json_heap_watch(void) {
    json_heap_now = 0;
    json_heap_most = 0;
    cJSON_Hooks hooks = {.malloc_fn = json_heap_allocate, .free_fn = json_heap_release};
    cJSON_InitHooks(&hooks);
}

void json_heap_stop(void) {
    cJSON_InitHooks(NULL);
}

size_t json_heap_peak(void) {
    return json_heap_most;
}

size_t json_heap_live(void) {
    return json_heap_now;
}
