idf_component_register(
    SRCS
        "web_server.c"
        "web_server_json.c"
        "web_server_codec.c"
        "web_server_websocket.c"
        "web_server_broadcast.c"
        "web_server_assets.c"
    INCLUDE_DIRS "include"
    REQUIRES esp_http_server api_codec frame_ring perf array_count
)
