idf_component_register(
    SRCS "wifi_manager.c" "wifi_manager_settings.c"
    INCLUDE_DIRS "include"
    REQUIRES esp_wifi esp_netif esp_event esp_timer nvs_flash
    PRIV_REQUIRES mdns
)
