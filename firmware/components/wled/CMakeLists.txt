idf_component_register(
    SRCS
        "wled_message.c"
        "wled_effects.c"
        "wled_board.c"
        "wled_ws.c"
        "wled_ws_reader.c"
    INCLUDE_DIRS "include"
    REQUIRES api_types api_codec
)
