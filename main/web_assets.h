#pragma once

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

/* The web UI, gzipped at build time (tools/embed_web.py, from web/dist). */
typedef struct {
    const char *path;           /* URL path, e.g. "/index.html" */
    const char *mime;
    const uint8_t *data;        /* gzip */
    size_t size;
    bool immutable;             /* content-hashed: cache forever */
} web_asset_t;

extern const web_asset_t web_assets[];
extern const size_t web_assets_count;
