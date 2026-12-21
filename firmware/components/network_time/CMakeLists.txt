idf_component_register(
    SRCS "network_time.c" "network_time_store.c"
    INCLUDE_DIRS "include"
    PRIV_REQUIRES esp_netif lwip nvs_flash
)
