idf_component_register(
    SRCS
        "main.c"
        "wifi.c"
        "http_server.c"
        "loconet_bridge.c"
        "loconet_json.c"
        "status_led.c"
        "layout_state.c"
        "throttles.c"
        "system_api.c"
        "web_server.c"
    INCLUDE_DIRS "."
    EMBED_TXTFILES "www/openapi.json" "www/docs.html"
    REQUIRES
        loconet-esp32
        esp_driver_gpio
        esp_wifi
        esp_netif
        esp_event
        esp_timer
        esp_http_server
        esp_app_format
        nvs_flash
        json
        app_update
        espcoredump
        spi_flash
)

# Test-only: idf.py -B build-crash -DGATEWAY_TEST_CRASH_ON_BOOT=1 build
if(GATEWAY_TEST_CRASH_ON_BOOT)
    target_compile_definitions(${COMPONENT_LIB} PRIVATE GATEWAY_TEST_CRASH_ON_BOOT=1)
endif()

# Web UI: built from web/ with npm (Vite) and embedded gzipped, so the app image carries
# the whole UI and one OTA updates both. Rebuilt whenever web/ changes. Requires Node.js.
if(NOT CMAKE_BUILD_EARLY_EXPANSION)
    set(WEB_DIR "${CMAKE_CURRENT_LIST_DIR}/../web")
    set(WEB_ASSETS_C "${CMAKE_CURRENT_BINARY_DIR}/web_assets.c")
    set(WEB_DEPS_STAMP "${WEB_DIR}/node_modules/.package-lock.json")
    file(GLOB_RECURSE WEB_SOURCES CONFIGURE_DEPENDS "${WEB_DIR}/src/*")
    list(APPEND WEB_SOURCES
        "${WEB_DIR}/index.html" "${WEB_DIR}/package.json" "${WEB_DIR}/vite.config.ts" "${WEB_DIR}/tsconfig.json")

    find_program(NPM NAMES npm.cmd npm)
    if(NOT NPM)
        message(FATAL_ERROR "npm not found: install Node.js to build the web UI (web/)")
    endif()
    idf_build_get_property(python PYTHON)

    add_custom_command(
        OUTPUT "${WEB_DEPS_STAMP}"
        COMMAND "${NPM}" install --no-audit --no-fund
        DEPENDS "${WEB_DIR}/package.json" "${WEB_DIR}/package-lock.json"
        WORKING_DIRECTORY "${WEB_DIR}"
        COMMENT "Installing web UI dependencies"
        VERBATIM)

    add_custom_command(
        OUTPUT "${WEB_ASSETS_C}"
        COMMAND "${NPM}" run build
        COMMAND "${python}" "${CMAKE_CURRENT_LIST_DIR}/../tools/embed_web.py" "${WEB_DIR}/dist" "${WEB_ASSETS_C}"
        DEPENDS ${WEB_SOURCES} "${WEB_DEPS_STAMP}" "${CMAKE_CURRENT_LIST_DIR}/../tools/embed_web.py"
        WORKING_DIRECTORY "${WEB_DIR}"
        COMMENT "Building web UI"
        VERBATIM)

    target_sources(${COMPONENT_LIB} PRIVATE "${WEB_ASSETS_C}")
endif()
