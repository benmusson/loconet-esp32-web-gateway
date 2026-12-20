#pragma once

#include "esp_http_server.h"

// Register the wildcard GET route for the embedded web UI. Register it after every other
// route: the wildcard would otherwise shadow them.
esp_err_t web_server_register(httpd_handle_t server);
