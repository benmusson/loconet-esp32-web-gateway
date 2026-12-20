/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "web_server.h"

#define WEB_SERVER_INDEX "/index.html"
#define WEB_SERVER_CACHE_FOREVER "public, max-age=31536000, immutable"
#define WEB_SERVER_CACHE_REVALIDATE "no-cache"

typedef struct WebServerAssets {
    const WebServerAsset *assets;
    size_t count;
} WebServerAssets;

static WebServerAssets web_server_served;

static const WebServerAsset *web_server_find_asset(const char *const path, const size_t length) {
    for (size_t i = 0; i < web_server_served.count; i++) {
        const WebServerAsset *const asset = &web_server_served.assets[i];
        if (strlen(asset->path) == length && strncmp(asset->path, path, length) == 0) {
            return asset;
        }
    }
    return NULL;
}

static bool web_server_has_extension(const char *const path, const size_t length) {
    const char *const last_slash = memrchr(path, '/', length);
    const size_t segment_start = last_slash ? (size_t)(last_slash - path) : 0;
    return memchr(path + segment_start, '.', length - segment_start) != NULL;
}

static const WebServerAsset *web_server_asset_for(const char *const uri) {
    const size_t length = strcspn(uri, "?#");
    const WebServerAsset *const asset = web_server_find_asset(uri, length);
    if (asset) {
        return asset;
    }
    if (web_server_has_extension(uri, length)) {
        return NULL;
    }
    return web_server_find_asset(WEB_SERVER_INDEX, strlen(WEB_SERVER_INDEX));
}

static esp_err_t web_server_serve_asset(httpd_req_t *const req) {
    const WebServerAsset *const asset = web_server_asset_for(req->uri);
    if (!asset) {
        return httpd_resp_send_err(req, HTTPD_404_NOT_FOUND, "Not found");
    }
    httpd_resp_set_type(req, asset->mime_type);
    httpd_resp_set_hdr(req, "Content-Encoding", "gzip");
    httpd_resp_set_hdr(req, "Cache-Control", asset->immutable ? WEB_SERVER_CACHE_FOREVER : WEB_SERVER_CACHE_REVALIDATE);
    return httpd_resp_send(req, (const char *)asset->data, (ssize_t)asset->size);
}

esp_err_t web_server_register_assets(
    const httpd_handle_t server,
    const WebServerAsset *const assets,
    const size_t count
) {
    web_server_served = (WebServerAssets){.assets = assets, .count = count};
    const httpd_uri_t route = {.uri = "/*", .method = HTTP_GET, .handler = web_server_serve_asset};
    return web_server_register(server, &route, 1);
}
