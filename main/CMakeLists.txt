idf_component_register(
    SRCS
        "main.c"
        "wifi.c"
        "http_server.c"
        "loconet_bridge.c"
        "loconet_json.c"
        "status_led.c"
        "layout_state.c"
    INCLUDE_DIRS "."
    EMBED_TXTFILES "www/index.html" "www/openapi.json" "www/docs.html"
    REQUIRES
        loconet-esp32
        esp_driver_gpio
        esp_wifi
        esp_netif
        esp_event
        esp_timer
        esp_http_server
        esp_app_format
        nvs_flash
        json
)
