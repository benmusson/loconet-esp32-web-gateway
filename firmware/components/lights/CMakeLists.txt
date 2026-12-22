idf_component_register(
    SRCS
        "lights.c"
        "lights_config.c"
        "lights_message.c"
        "lights_effects.c"
        "lights_board.c"
        "lights_saved.c"
        "lights_saved_migrate.c"
        "lights_tick.c"
        "lights_moments.c"
        "lights_moments_visits.c"
        "lights_sun.c"
        "lights_ws.c"
        "lights_ws_reader.c"
    INCLUDE_DIRS "include"
    REQUIRES api_types api_codec json
)

if(NOT ESP_PLATFORM)
    target_link_libraries(${COMPONENT_LIB} PUBLIC m)
endif()
