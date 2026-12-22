idf_component_register(
    SRCS
        "lights.c"
        "lights_config.c"
        "lights_message.c"
        "lights_effects.c"
        "lights_board.c"
        "lights_saved.c"
        "lights_saved_migrate.c"
    INCLUDE_DIRS "include"
    REQUIRES api_types api_codec json
)
