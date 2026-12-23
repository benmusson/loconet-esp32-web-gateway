idf_component_register(
    SRCS "ota_update.c" "ota_update_health.c"
    INCLUDE_DIRS "include"
    REQUIRES esp_http_server app_update
    PRIV_REQUIRES bootloader_support esp_app_format esp_timer perf array_count
)
