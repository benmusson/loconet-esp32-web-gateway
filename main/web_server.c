#include <string.h>

#include "esp_log.h"

#include "http_server.h"
#include "web_assets.h"
#include "web_server.h"

static const char *TAG = "web";

static const web_asset_t *find_asset(const char *path, size_t len) {
    for (size_t i = 0; i < web_assets_count; i++) {
        if (strlen(web_assets[i].path) == len && strncmp(web_assets[i].path, path, len) == 0) return &web_assets[i];
    }
    return NULL;
}

// GET /...: the embedded UI. Unknown paths without a file extension get index.html, so
// client-side routes still load the app.
static esp_err_t static_get(httpd_req_t *req) {
    const char *uri = req->uri;
    size_t len = strcspn(uri, "?#");

    const web_asset_t *asset = NULL;
    if (len == 1 && uri[0] == '/') {
        asset = find_asset("/index.html", strlen("/index.html"));
    } else {
        asset = find_asset(uri, len);
        if (!asset) {
            /* A path like /assets/x.js that doesn't exist is a real 404. */
            const char *last = memrchr(uri, '/', len);
            const bool has_ext = last && memchr(last, '.', len - (last - uri));
            if (!has_ext) asset = find_asset("/index.html", strlen("/index.html"));
        }
    }

    if (!asset) return httpd_resp_send_err(req, HTTPD_404_NOT_FOUND, "Not found");

    httpd_resp_set_type(req, asset->mime);
    httpd_resp_set_hdr(req, "Content-Encoding", "gzip");
    httpd_resp_set_hdr(req, "Cache-Control", asset->immutable ? "public, max-age=31536000, immutable" : "no-cache");
    return httpd_resp_send(req, (const char *)asset->data, asset->size);
}

esp_err_t web_server_register(httpd_handle_t server) {
    const httpd_uri_t route = { .uri = "/*", .method = HTTP_GET, .handler = static_get };
    ESP_LOGI(TAG, "Serving web UI: %u files", (unsigned)web_assets_count);
    return http_server_register_route(server, &route);
}
