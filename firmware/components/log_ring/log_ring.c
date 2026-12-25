/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "log_ring.h"

#include <stdbool.h>
#include <stdio.h>
#include <string.h>

#include "esp_log.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "freertos/task.h"

#define LOG_RING_LINE_SIZE 256
#define LOG_RING_CHUNK_SIZE 256
#define LOG_RING_ESCAPE 0x1B

typedef struct LogRing {
    char text[LOG_RING_SIZE];
    uint64_t total;
    vprintf_like_t forward;
    SemaphoreHandle_t line_lock;
    char line[LOG_RING_LINE_SIZE];
} LogRing;

static LogRing log_ring;
static portMUX_TYPE log_ring_lock = portMUX_INITIALIZER_UNLOCKED;

static void log_ring_append(const char *const text, const size_t size) {
    taskENTER_CRITICAL(&log_ring_lock);
    for (size_t i = 0; i < size; i++) log_ring.text[log_ring.total++ % LOG_RING_SIZE] = text[i];
    taskEXIT_CRITICAL(&log_ring_lock);
}

static size_t log_ring_strip_colours(char *const line, const size_t size) {
    size_t kept = 0;
    for (size_t i = 0; i < size; i++) {
        if (line[i] == LOG_RING_ESCAPE) {
            while (i < size && line[i] != 'm') i++;
            continue;
        }
        line[kept++] = line[i];
    }
    return kept;
}

static bool log_ring_can_wait(void) {
    return !xPortInIsrContext() && xTaskGetSchedulerState() == taskSCHEDULER_RUNNING && log_ring.line_lock;
}

static int log_ring_vprintf(const char *const format, va_list arguments) {
    if (!log_ring_can_wait() || xSemaphoreTake(log_ring.line_lock, portMAX_DELAY) != pdTRUE) {
        return log_ring.forward(format, arguments);
    }
    va_list copy;
    va_copy(copy, arguments);
    const int length = vsnprintf(log_ring.line, sizeof(log_ring.line), format, copy);
    va_end(copy);
    const bool whole = length >= 0 && length < (int)sizeof(log_ring.line);
    if (whole) fputs(log_ring.line, stdout);
    if (length > 0) {
        const size_t size = whole ? (size_t)length : sizeof(log_ring.line) - 1;
        log_ring_append(log_ring.line, log_ring_strip_colours(log_ring.line, size));
    }
    xSemaphoreGive(log_ring.line_lock);
    return whole ? length : log_ring.forward(format, arguments);
}

void log_ring_start(void) {
    log_ring.line_lock = xSemaphoreCreateMutex();
    log_ring.forward = esp_log_set_vprintf(log_ring_vprintf);
}

typedef struct LogRingChunk {
    char text[LOG_RING_CHUNK_SIZE];
    size_t size;
} LogRingChunk;

static uint64_t log_ring_total(void) {
    taskENTER_CRITICAL(&log_ring_lock);
    const uint64_t total = log_ring.total;
    taskEXIT_CRITICAL(&log_ring_lock);
    return total;
}

static uint64_t log_ring_oldest(const uint64_t total) {
    return total > LOG_RING_SIZE ? total - LOG_RING_SIZE : 0;
}

static uint64_t log_ring_copy(uint64_t at, const uint64_t end, LogRingChunk *const out) {
    taskENTER_CRITICAL(&log_ring_lock);
    const uint64_t oldest = log_ring_oldest(log_ring.total);
    if (at < oldest) at = oldest;
    const uint64_t left = end > at ? end - at : 0;
    out->size = left < sizeof(out->text) ? (size_t)left : sizeof(out->text);
    for (size_t i = 0; i < out->size; i++) out->text[i] = log_ring.text[(at + i) % LOG_RING_SIZE];
    taskEXIT_CRITICAL(&log_ring_lock);
    return at;
}

static size_t log_ring_line_start(const LogRingChunk *const chunk) {
    const char *const newline = memchr(chunk->text, '\n', chunk->size);
    return newline ? (size_t)(newline - chunk->text) + 1 : chunk->size;
}

bool log_ring_stream(const LogRingEmit emit, void *const context) {
    const uint64_t end = log_ring_total();
    uint64_t at = log_ring_oldest(end);
    bool aligned = at == 0;
    LogRingChunk chunk;
    while (at < end) {
        at = log_ring_copy(at, end, &chunk);
        const size_t skip = aligned ? 0 : log_ring_line_start(&chunk);
        aligned = aligned || skip < chunk.size;
        if (chunk.size > skip && !emit(context, chunk.text + skip, chunk.size - skip)) return false;
        at += chunk.size;
    }
    return true;
}
