/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "perf_counters.h"
#include "web_server.h"

#define WEB_SERVER_INDEX "/index.html"
#define WEB_SERVER_PATH_SIZE 128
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
        if (strlen(asset->path) == length && strncmp(asset->path, path, length) == 0) return asset;
    }
    return NULL;
}

static bool web_server_has_extension(const char *const path, const size_t length) {
    const char *const last_slash = memrchr(path, '/', length);
    const size_t segment_start = last_slash ? (size_t)(last_slash - path) : 0;
    return memchr(path + segment_start, '.', length - segment_start) != NULL;
}

static size_t web_server_index_directory_length(const WebServerAsset *const asset) {
    const size_t length = strlen(asset->path);
    const size_t index_length = strlen(WEB_SERVER_INDEX);
    if (length < index_length || strcmp(asset->path + length - index_length, WEB_SERVER_INDEX) != 0) return 0;
    return length - index_length + 1;
}

static const WebServerAsset *web_server_app_index(const char *const path, const size_t length) {
    const WebServerAsset *best = NULL;
    size_t best_length = 0;
    for (size_t i = 0; i < web_server_served.count; i++) {
        const WebServerAsset *const asset = &web_server_served.assets[i];
        const size_t directory = web_server_index_directory_length(asset);
        const bool contains = directory > 0 && directory <= length && strncmp(asset->path, path, directory) == 0;
        if (contains && directory > best_length) {
            best = asset;
            best_length = directory;
        }
    }
    return best;
}

static bool web_server_is_app_directory(const char *const path, const size_t length) {
    char index[WEB_SERVER_PATH_SIZE];
    const int written = snprintf(index, sizeof(index), "%.*s%s", (int)length, path, WEB_SERVER_INDEX);
    return written > 0 && (size_t)written < sizeof(index) && web_server_find_asset(index, (size_t)written) != NULL;
}

static esp_err_t web_server_redirect_to_directory(httpd_req_t *const req, const size_t length) {
    char location[WEB_SERVER_PATH_SIZE];
    snprintf(location, sizeof(location), "%.*s/", (int)length, req->uri);
    httpd_resp_set_status(req, "301 Moved Permanently");
    httpd_resp_set_hdr(req, "Location", location);
    return httpd_resp_send(req, NULL, 0);
}

static esp_err_t web_server_send_asset(httpd_req_t *const req, const WebServerAsset *const asset) {
    httpd_resp_set_type(req, asset->mime_type);
    httpd_resp_set_hdr(req, "Content-Encoding", "gzip");
    httpd_resp_set_hdr(req, "Cache-Control", asset->immutable ? WEB_SERVER_CACHE_FOREVER : WEB_SERVER_CACHE_REVALIDATE);
    return httpd_resp_send(req, (const char *)asset->data, (ssize_t)asset->size);
}

static esp_err_t web_server_find_and_send(httpd_req_t *const req) {
    const size_t length = strcspn(req->uri, "?#");
    const WebServerAsset *const asset = web_server_find_asset(req->uri, length);
    if (asset) return web_server_send_asset(req, asset);
    if (web_server_is_app_directory(req->uri, length)) return web_server_redirect_to_directory(req, length);
    const WebServerAsset *const index =
        web_server_has_extension(req->uri, length) ? NULL : web_server_app_index(req->uri, length);
    if (!index) return httpd_resp_send_err(req, HTTPD_404_NOT_FOUND, "Not found");
    return web_server_send_asset(req, index);
}

static esp_err_t web_server_serve_asset(httpd_req_t *const req) {
    const int64_t started_us = perf_now_us();
    const esp_err_t result = web_server_find_and_send(req);
    perf_time(PERF_TIMER_HTTP_ASSETS, started_us);
    return result;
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
