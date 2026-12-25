idf_component_register(
    SRCS
        "outbound_http.c"
        "wled_socket.c"
        "http_fetch.c"
        "wled_discover.c"
        "weather.c"
    INCLUDE_DIRS "include"
    REQUIRES lights wled api_types esp_http_client
    PRIV_REQUIRES api_codec device mdns lwip esp_timer
)
