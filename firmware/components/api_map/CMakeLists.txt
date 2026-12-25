idf_component_register(
    SRCS
        "api_map_layout.c"
        "api_map_lock.c"
        "api_map_packet.c"
        "api_map_packet_fields.c"
        "api_map_snapshot.c"
        "api_map_throttle.c"
        "api_map_train.c"
    INCLUDE_DIRS "include"
    REQUIRES api_types gateway_state loconet_state train array_count
)
