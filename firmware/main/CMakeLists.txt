get_filename_component(GATEWAY_ROOT "${CMAKE_CURRENT_LIST_DIR}/../.." ABSOLUTE)
set(GATEWAY_GENERATED "${CMAKE_CURRENT_BINARY_DIR}/generated")
file(MAKE_DIRECTORY "${GATEWAY_GENERATED}/c")

include("${CMAKE_CURRENT_LIST_DIR}/core_sources.cmake")

idf_component_register(
    SRCS
        ${GATEWAY_CORE_SOURCES}
        "main.c"
        "gateway.c"
        "gateway_train.c"
        "control.c"
        "events.c"
        "status.c"
        "leds.c"
        "train_store.c"
        "api_reply.c"
        "api_status.c"
        "api_layout.c"
        "api_throttles.c"
        "api_system.c"
        "api_train.c"
    INCLUDE_DIRS "." "${GATEWAY_GENERATED}/c"
    REQUIRES
        loconet-esp32
        api_codec
        web_server
        wifi_manager
        ota_update
        log_ring
        crash_dump
        device
        network_time
        json
        esp_driver_gpio
        esp_timer
        esp_app_format
        nvs_flash
)

if(NOT CMAKE_BUILD_EARLY_EXPANSION)
    include("${GATEWAY_ROOT}/tools/generate/cmake/generated.cmake")
    generated_check(
        NAME gateway_generated
        ROOT "${GATEWAY_ROOT}"
        STAMPS api web
        COPY c/api_types.h c/api_types.c c/api_routes.h c/api_routes.c openapi.json web.sha256
        OUTPUT "${GATEWAY_GENERATED}")
    add_dependencies(${COMPONENT_LIB} gateway_generated)
    target_sources(${COMPONENT_LIB} PRIVATE "${GATEWAY_GENERATED}/c/api_types.c" "${GATEWAY_GENERATED}/c/api_routes.c")

    web_server_embed_assets(
        TARGET ${COMPONENT_LIB}
        MOUNTS "/=${GATEWAY_ROOT}/generated/web/train" "/station/=${GATEWAY_ROOT}/generated/web/station"
        EXTRA "/openapi.json=${GATEWAY_GENERATED}/openapi.json"
        DEPENDS "${GATEWAY_GENERATED}/web.sha256" "${GATEWAY_GENERATED}/openapi.json")
endif()
