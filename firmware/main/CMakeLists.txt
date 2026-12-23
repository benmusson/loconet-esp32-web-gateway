get_filename_component(GATEWAY_ROOT "${CMAKE_CURRENT_LIST_DIR}/../.." ABSOLUTE)
set(GATEWAY_GENERATED "${CMAKE_CURRENT_BINARY_DIR}/generated")
file(MAKE_DIRECTORY "${GATEWAY_GENERATED}/c")

idf_component_register(
    SRCS
        "main.c"
        "gateway.c"
        "gateway_train.c"
        "control.c"
        "events.c"
        "status.c"
        "leds.c"
        "lights_fetch.c"
        "lights_socket.c"
        "lights_clock.c"
        "lights_weather.c"
        "lights_discover.c"
        "gateway_lights.c"
        "gateway_lights_link.c"
        "json_store.c"
        "settings_esp.c"
        "train_settings.c"
        "lights_settings.c"
        "village_settings.c"
        "api_settings.c"
        "status_tasks.c"
        "task_stacks.c"
        "api_performance.c"
        "performance_memory.c"
        "performance_tasks.c"
        "performance_flash.c"
        "api_reply.c"
        "api_status.c"
        "api_found.c"
        "api_layout.c"
        "api_throttles.c"
        "api_system.c"
        "api_train.c"
        "api_lights.c"
        "api_village.c"
        "${GATEWAY_GENERATED}/c/api_routes.c"
    INCLUDE_DIRS "." "${GATEWAY_GENERATED}/c"
    REQUIRES
        loconet-esp32
        array_count
        local_clock
        settings
        perf
        api_codec
        api_types
        loconet_state
        train
        lights
        village
        gateway_state
        gateway_api
        web_server
        wifi_manager
        ota_update
        log_ring
        crash_dump
        device
        network_time
        esp_driver_gpio
        esp_timer
        esp_app_format
        nvs_flash
        app_update
        bootloader_support
        esp_partition
        esp_http_client
        mdns
)

if(NOT CMAKE_BUILD_EARLY_EXPANSION)
    include("${GATEWAY_ROOT}/packages/generate/cmake/generated.cmake")
    generated_check(
        NAME gateway_generated
        ROOT "${GATEWAY_ROOT}"
        STAMPS api web
        COPY c/api_routes.h c/api_routes.c openapi.json web.sha256
        OUTPUT "${GATEWAY_GENERATED}")
    add_dependencies(gateway_generated api_types_generated)
    add_dependencies(${COMPONENT_LIB} gateway_generated)

    web_server_embed_assets(
        TARGET ${COMPONENT_LIB}
        MOUNTS
            "/=${GATEWAY_ROOT}/generated/web/train"
            "/station/=${GATEWAY_ROOT}/generated/web/station"
            "/assets/=${GATEWAY_ROOT}/generated/web/assets"
        EXTRA "/openapi.json=${GATEWAY_GENERATED}/openapi.json"
        DEPENDS "${GATEWAY_GENERATED}/web.sha256" "${GATEWAY_GENERATED}/openapi.json")
endif()
