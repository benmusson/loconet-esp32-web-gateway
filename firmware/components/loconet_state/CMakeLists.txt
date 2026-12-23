idf_component_register(
    SRCS
        "layout.c"
        "packets.c"
        "dcc.c"
        "throttle.c"
        "throttle_send.c"
        "throttle_events.c"
    INCLUDE_DIRS "include"
    REQUIRES loconet-esp32 array_count
)
