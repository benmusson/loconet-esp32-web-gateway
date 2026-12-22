/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_socket.h"

#include <errno.h>
#include <fcntl.h>
#include <netdb.h>
#include <netinet/in.h>
#include <netinet/tcp.h>
#include <stdio.h>
#include <string.h>
#include <sys/select.h>
#include <sys/socket.h>
#include <sys/time.h>
#include <unistd.h>

#define SOCKET_CLOSED (-1)
#define SOCKET_PORT_SIZE 6
#define SOCKET_REQUEST_SIZE 256
#define SOCKET_POLL_READS 32
#define SOCKET_MS_PER_SECOND 1000
#define SOCKET_US_PER_MS 1000
#define SOCKET_RANDOM_BYTES 4
#define SOCKET_BYTE_BITS 8
#define SOCKET_CONTROL_FRAME (LIGHTS_WS_CONTROL_LIMIT + LIGHTS_WS_HEADER_LIMIT)

void lights_socket_init(LightsSocket *const socket, uint32_t (*const random)(void)) {
    socket->fd = SOCKET_CLOSED;
    socket->random = random;
    lights_ws_reader_init(&socket->reader);
}

bool lights_socket_is_open(const LightsSocket *const socket) {
    return socket->fd != SOCKET_CLOSED;
}

void lights_socket_close(LightsSocket *const socket) {
    if (socket->fd != SOCKET_CLOSED) close(socket->fd);
    socket->fd = SOCKET_CLOSED;
}

static struct timeval socket_time(const uint32_t ms) {
    return (struct timeval){
        .tv_sec = (time_t)(ms / SOCKET_MS_PER_SECOND),
        .tv_usec = (suseconds_t)((ms % SOCKET_MS_PER_SECOND) * SOCKET_US_PER_MS),
    };
}

static bool socket_wait_connected(const int fd, const uint32_t timeout_ms) {
    fd_set writable;
    FD_ZERO(&writable);
    FD_SET(fd, &writable);
    struct timeval timeout = socket_time(timeout_ms);
    if (select(fd + 1, NULL, &writable, NULL, &timeout) != 1) return false;
    int error = 0;
    socklen_t size = sizeof(error);
    return getsockopt(fd, SOL_SOCKET, SO_ERROR, &error, &size) == 0 && error == 0;
}

static bool socket_connect(const int fd, const struct addrinfo *const address, const uint32_t timeout_ms) {
    const int flags = fcntl(fd, F_GETFL, 0);
    if (flags < 0 || fcntl(fd, F_SETFL, flags | O_NONBLOCK) < 0) return false;
    const int started = connect(fd, address->ai_addr, address->ai_addrlen);
    const bool connected = started == 0 || (errno == EINPROGRESS && socket_wait_connected(fd, timeout_ms));
    if (!connected || fcntl(fd, F_SETFL, flags) < 0) return false;
    const struct timeval timeout = socket_time(timeout_ms);
    const int one = 1;
    setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &timeout, sizeof(timeout));
    setsockopt(fd, SOL_SOCKET, SO_SNDTIMEO, &timeout, sizeof(timeout));
    setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof(one));
    return true;
}

static int socket_dial(const char *const address, const uint32_t timeout_ms) {
    char host[LIGHTS_WS_HOST_SIZE];
    uint16_t port;
    if (!lights_ws_address(address, host, &port)) return SOCKET_CLOSED;
    char port_text[SOCKET_PORT_SIZE];
    snprintf(port_text, sizeof(port_text), "%u", port);
    const struct addrinfo hints = {.ai_family = AF_INET, .ai_socktype = SOCK_STREAM};
    struct addrinfo *found = NULL;
    if (getaddrinfo(host, port_text, &hints, &found) != 0 || !found) return SOCKET_CLOSED;
    int fd = socket(found->ai_family, found->ai_socktype, found->ai_protocol);
    if (fd >= 0 && !socket_connect(fd, found, timeout_ms)) {
        close(fd);
        fd = SOCKET_CLOSED;
    }
    freeaddrinfo(found);
    return fd < 0 ? SOCKET_CLOSED : fd;
}

static void socket_random_bytes(LightsSocket *const socket, uint8_t *const out, const size_t count) {
    for (size_t i = 0; i < count; i += SOCKET_RANDOM_BYTES) {
        const uint32_t value = socket->random();
        for (size_t j = 0; j < SOCKET_RANDOM_BYTES && i + j < count; j++) {
            out[i + j] = (uint8_t)(value >> (j * SOCKET_BYTE_BITS));
        }
    }
}

static bool socket_send_all(const int fd, const uint8_t *const data, const size_t length) {
    size_t sent = 0;
    while (sent < length) {
        const ssize_t written = send(fd, data + sent, length - sent, 0);
        if (written <= 0) return false;
        sent += (size_t)written;
    }
    return true;
}

static bool socket_send_request(LightsSocket *const socket, const char *const address) {
    uint8_t random[LIGHTS_WS_KEY_BYTES];
    socket_random_bytes(socket, random, sizeof(random));
    char key[LIGHTS_WS_KEY_SIZE];
    lights_ws_key(random, key);
    char request[SOCKET_REQUEST_SIZE];
    const size_t length = lights_ws_request(request, sizeof(request), address, key);
    return length > 0 && socket_send_all(socket->fd, (const uint8_t *)request, length);
}

static bool socket_skip(LightsSocket *const socket, const uint8_t *data, size_t length);

static bool socket_read_head(LightsSocket *const socket) {
    char *const head = (char *)socket->buffer;
    size_t length = 0;
    for (;;) {
        if (length == sizeof(socket->buffer)) return false;
        const ssize_t got = recv(socket->fd, head + length, sizeof(socket->buffer) - length, 0);
        if (got <= 0) return false;
        length += (size_t)got;
        const size_t end = lights_ws_head_end(head, length);
        if (end == 0) continue;
        if (!lights_ws_head_accepted(head, end)) return false;
        return socket_skip(socket, socket->buffer + end, length - end);
    }
}

bool lights_socket_open(LightsSocket *const socket, const char *const address, const uint32_t timeout_ms) {
    lights_socket_close(socket);
    lights_ws_reader_init(&socket->reader);
    socket->fd = socket_dial(address, timeout_ms);
    if (socket->fd == SOCKET_CLOSED) return false;
    if (socket_send_request(socket, address) && socket_read_head(socket)) return true;
    lights_socket_close(socket);
    return false;
}

static bool socket_send_frame(
    LightsSocket *const socket,
    uint8_t *const out,
    const size_t size,
    const LightsWsOpcode opcode,
    const uint8_t *const payload,
    const size_t length
) {
    uint8_t mask[LIGHTS_WS_MASK_BYTES];
    socket_random_bytes(socket, mask, sizeof(mask));
    const size_t frame = lights_ws_frame(out, size, opcode, payload, length, mask);
    return frame > 0 && socket_send_all(socket->fd, out, frame);
}

static bool socket_pong(LightsSocket *const socket) {
    uint8_t frame[SOCKET_CONTROL_FRAME];
    const LightsWsReader *const reader = &socket->reader;
    return socket_send_frame(socket, frame, sizeof(frame), LIGHTS_WS_PONG, reader->control, reader->control_length);
}

static bool socket_skip(LightsSocket *const socket, const uint8_t *data, size_t length) {
    while (length > 0) {
        size_t used = 0;
        const LightsWsEvent event = lights_ws_read(&socket->reader, data, length, &used);
        data += used;
        length -= used;
        if (event == LIGHTS_WS_READ_CLOSE || event == LIGHTS_WS_READ_BAD) return false;
        if (event == LIGHTS_WS_READ_PING && !socket_pong(socket)) return false;
    }
    return true;
}

bool lights_socket_poll(LightsSocket *const socket) {
    if (socket->fd == SOCKET_CLOSED) return false;
    for (int reads = 0; reads < SOCKET_POLL_READS; reads++) {
        const ssize_t got = recv(socket->fd, socket->buffer, sizeof(socket->buffer), MSG_DONTWAIT);
        if (got < 0 && (errno == EAGAIN || errno == EWOULDBLOCK)) return true;
        if (got <= 0 || !socket_skip(socket, socket->buffer, (size_t)got)) {
            lights_socket_close(socket);
            return false;
        }
    }
    return true;
}

bool lights_socket_send_text(LightsSocket *const socket, const char *const text, const size_t length) {
    if (socket->fd == SOCKET_CLOSED || length > LIGHTS_MESSAGE_LIMIT) return false;
    return socket_send_frame(
        socket,
        socket->buffer,
        sizeof(socket->buffer),
        LIGHTS_WS_TEXT,
        (const uint8_t *)text,
        length
    );
}
