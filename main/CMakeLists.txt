set(GATEWAY_ROOT "${CMAKE_CURRENT_LIST_DIR}/..")
set(GATEWAY_GENERATED "${CMAKE_CURRENT_BINARY_DIR}/generated")
file(MAKE_DIRECTORY "${GATEWAY_GENERATED}")

idf_component_register(
    SRCS
        "main.c"
        "gateway.c"
        "gateway_state.c"
        "control.c"
        "events.c"
        "status.c"
        "leds.c"
        "layout.c"
        "packets.c"
        "dcc.c"
        "throttle.c"
        "train.c"
        "train_config.c"
        "train_route.c"
        "train_plan.c"
        "train_motion.c"
        "train_sensor.c"
        "train_tick.c"
        "train_estimate.c"
        "train_store.c"
        "gateway_train.c"
        "json_layout.c"
        "json_throttle.c"
        "json_packet.c"
        "json_status.c"
        "json_event.c"
        "json_request.c"
        "json_train.c"
        "json_train_config.c"
        "json_train_parse.c"
        "api_reply.c"
        "api_status.c"
        "api_layout.c"
        "api_throttles.c"
        "api_system.c"
        "api_train.c"
    INCLUDE_DIRS "." "${GATEWAY_GENERATED}"
    REQUIRES
        loconet-esp32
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
    find_program(NPM NAMES npm.cmd npm REQUIRED)
    set(npm_installed "${GATEWAY_ROOT}/node_modules/.package-lock.json")
    file(GLOB_RECURSE api_sources CONFIGURE_DEPENDS "${GATEWAY_ROOT}/apps/api/src/*" "${GATEWAY_ROOT}/packages/api-tools/src/*")
    file(GLOB_RECURSE web_sources CONFIGURE_DEPENDS
        "${GATEWAY_ROOT}/apps/train/src/*"
        "${GATEWAY_ROOT}/apps/station/src/*"
        "${GATEWAY_ROOT}/apps/common/src/*"
        "${GATEWAY_ROOT}/packages/ui/src/*")

    add_custom_command(
        OUTPUT "${npm_installed}"
        COMMAND "${NPM}" ci --no-audit --no-fund
        DEPENDS "${GATEWAY_ROOT}/package-lock.json"
        WORKING_DIRECTORY "${GATEWAY_ROOT}"
        COMMENT "Installing npm packages"
        VERBATIM)

    add_custom_command(
        OUTPUT "${GATEWAY_GENERATED}/api_routes.h" "${GATEWAY_GENERATED}/api_routes.c" "${GATEWAY_GENERATED}/openapi.json"
        COMMAND "${NPM}" run generate -w @loconet-gateway/api -- "${GATEWAY_GENERATED}"
        DEPENDS ${api_sources} "${npm_installed}"
        WORKING_DIRECTORY "${GATEWAY_ROOT}"
        COMMENT "Generating the API routes and OpenAPI document"
        VERBATIM)
    target_sources(${COMPONENT_LIB} PRIVATE "${GATEWAY_GENERATED}/api_routes.c")

    web_server_embed_assets(
        TARGET ${COMPONENT_LIB}
        MOUNTS "/=${GATEWAY_ROOT}/apps/train/dist" "/station/=${GATEWAY_ROOT}/apps/station/dist"
        EXTRA "/openapi.json=${GATEWAY_GENERATED}/openapi.json"
        BUILD_COMMAND "${NPM}" run build -w @loconet-gateway/train -w @loconet-gateway/station
        WORKING_DIRECTORY "${GATEWAY_ROOT}"
        DEPENDS ${web_sources} "${npm_installed}" "${GATEWAY_GENERATED}/openapi.json")
endif()
