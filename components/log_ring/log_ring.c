/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "log_ring.h"

#include <stdbool.h>
#include <stdio.h>
#include <string.h>

#include "esp_log.h"
#include "freertos/FreeRTOS.h"

#define LOG_RING_LINE_SIZE 256
#define LOG_RING_ESCAPE 0x1B

typedef struct LogRing {
    char text[LOG_RING_SIZE];
    size_t head;
    bool wrapped;
    portMUX_TYPE lock;
    vprintf_like_t forward;
} LogRing;

static LogRing log_ring = {.lock = portMUX_INITIALIZER_UNLOCKED};

static void log_ring_append(const char *const text, const size_t size) {
    taskENTER_CRITICAL(&log_ring.lock);
    for (size_t i = 0; i < size; i++) {
        log_ring.text[log_ring.head++] = text[i];
        if (log_ring.head == LOG_RING_SIZE) {
            log_ring.head = 0;
            log_ring.wrapped = true;
        }
    }
    taskEXIT_CRITICAL(&log_ring.lock);
}

static size_t log_ring_strip_colours(const char *const line, const size_t size, char *const out) {
    size_t kept = 0;
    for (size_t i = 0; i < size; i++) {
        if (line[i] == LOG_RING_ESCAPE) {
            while (i < size && line[i] != 'm') {
                i++;
            }
            continue;
        }
        out[kept++] = line[i];
    }
    return kept;
}

static int log_ring_vprintf(const char *const format, va_list arguments) {
    char line[LOG_RING_LINE_SIZE];
    va_list copy;
    va_copy(copy, arguments);
    const int length = vsnprintf(line, sizeof(line), format, copy);
    va_end(copy);
    if (length > 0) {
        const size_t size = length < (int)sizeof(line) ? (size_t)length : sizeof(line) - 1;
        char plain[LOG_RING_LINE_SIZE];
        log_ring_append(plain, log_ring_strip_colours(line, size, plain));
    }
    return log_ring.forward(format, arguments);
}

void log_ring_start(void) {
    log_ring.forward = esp_log_set_vprintf(log_ring_vprintf);
}

static size_t log_ring_first_line(const char *const text, const size_t size) {
    const char *const newline = memchr(text, '\n', size);
    return newline ? (size_t)(newline - text) + 1 : 0;
}

size_t log_ring_read(char *const out) {
    taskENTER_CRITICAL(&log_ring.lock);
    const bool wrapped = log_ring.wrapped;
    const size_t head = log_ring.head;
    const size_t older = LOG_RING_SIZE - head;
    if (wrapped) {
        memcpy(out, log_ring.text + head, older);
        memcpy(out + older, log_ring.text, head);
    } else {
        memcpy(out, log_ring.text, head);
    }
    taskEXIT_CRITICAL(&log_ring.lock);
    const size_t size = wrapped ? LOG_RING_SIZE : head;
    const size_t start = wrapped ? log_ring_first_line(out, size) : 0;
    memmove(out, out + start, size - start);
    return size - start;
}
