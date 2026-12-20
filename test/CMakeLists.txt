cmake_minimum_required(VERSION 3.16)

project(gateway_host_tests LANGUAGES C)

include(FetchContent)
FetchContent_Declare(loconet GIT_REPOSITORY https://github.com/benmusson/loconet-c.git GIT_TAG v0.1.1)
FetchContent_Declare(cjson GIT_REPOSITORY https://github.com/DaveGamble/cJSON.git GIT_TAG v1.7.18 SOURCE_SUBDIR sources-only)
set(LOCONET_BUILD_TESTS OFF CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(loconet cjson)
add_library(cjson STATIC ${cjson_SOURCE_DIR}/cJSON.c)
target_include_directories(cjson PUBLIC ${cjson_SOURCE_DIR})

set(GATEWAY_ROOT ${CMAKE_CURRENT_SOURCE_DIR}/..)
set(GATEWAY_MAIN ${GATEWAY_ROOT}/main)
set(GATEWAY_GENERATED ${CMAKE_CURRENT_BINARY_DIR}/generated)
set(API_CODEC ${GATEWAY_ROOT}/components/api_codec)

find_program(NPM NAMES npm.cmd npm REQUIRED)
file(GLOB_RECURSE api_sources CONFIGURE_DEPENDS "${GATEWAY_ROOT}/apps/api/src/*" "${GATEWAY_ROOT}/packages/api-tools/src/*")
add_custom_command(
    OUTPUT ${GATEWAY_GENERATED}/api_types.h ${GATEWAY_GENERATED}/api_types.c
    COMMAND ${NPM} run generate -w @loconet-gateway/api -- ${GATEWAY_GENERATED}
    DEPENDS ${api_sources}
    WORKING_DIRECTORY ${GATEWAY_ROOT}
    COMMENT "Generating the API types and codecs"
    VERBATIM)

add_library(api_codec
    ${API_CODEC}/api_codec_decode.c
    ${API_CODEC}/api_codec_value.c
    ${API_CODEC}/api_codec_encode.c
    ${API_CODEC}/api_codec_integer.c
    ${API_CODEC}/api_codec_path.c
    ${API_CODEC}/api_codec_patterns.c
    ${API_CODEC}/api_codec_uri.c
    ${GATEWAY_GENERATED}/api_types.c
)
target_include_directories(api_codec PUBLIC ${API_CODEC}/include ${GATEWAY_GENERATED})
target_link_libraries(api_codec PUBLIC cjson)

add_library(gateway_core
    ${GATEWAY_MAIN}/gateway_state.c
    ${GATEWAY_MAIN}/layout.c
    ${GATEWAY_MAIN}/packets.c
    ${GATEWAY_MAIN}/dcc.c
    ${GATEWAY_MAIN}/throttle.c
    ${GATEWAY_MAIN}/train.c
    ${GATEWAY_MAIN}/train_config.c
    ${GATEWAY_MAIN}/train_route.c
    ${GATEWAY_MAIN}/train_plan.c
    ${GATEWAY_MAIN}/train_motion.c
    ${GATEWAY_MAIN}/train_sensor.c
    ${GATEWAY_MAIN}/train_tick.c
    ${GATEWAY_MAIN}/train_estimate.c
    ${GATEWAY_MAIN}/train_saved.c
    ${GATEWAY_MAIN}/train_saved_migrate.c
    ${GATEWAY_MAIN}/api_map_clock.c
    ${GATEWAY_MAIN}/api_map_layout.c
    ${GATEWAY_MAIN}/api_map_packet.c
    ${GATEWAY_MAIN}/api_map_packet_fields.c
    ${GATEWAY_MAIN}/api_map_snapshot.c
    ${GATEWAY_MAIN}/api_map_status.c
    ${GATEWAY_MAIN}/api_map_throttle.c
    ${GATEWAY_MAIN}/api_map_train_config.c
    ${GATEWAY_MAIN}/api_map_train_status.c
)
target_include_directories(gateway_core PUBLIC ${GATEWAY_MAIN})
target_link_libraries(gateway_core PUBLIC loconet api_codec)

function(gateway_host_target target)
    set_target_properties(${target} PROPERTIES C_STANDARD 11 C_STANDARD_REQUIRED ON C_EXTENSIONS OFF)
    target_compile_options(${target} PRIVATE -Wall -Wextra -Wpedantic -Werror)
    if(GATEWAY_SANITIZE)
        target_compile_options(${target} PRIVATE -fsanitize=address,undefined -fno-sanitize-recover=all)
        target_link_options(${target} PRIVATE -fsanitize=address,undefined)
    endif()
endfunction()

gateway_host_target(api_codec)
gateway_host_target(gateway_core)

enable_testing()

add_executable(gateway_tests
    unit/main.c
    unit/test.c
    unit/messages.c
    unit/test_layout.c
    unit/test_packets.c
    unit/test_dcc.c
    unit/test_throttle.c
    unit/test_api_codec.c
    unit/test_api_map.c
    unit/test_api_map_train.c
    unit/test_train_saved.c
    unit/train_harness.c
    unit/test_train.c
    unit/test_train_service.c
    unit/test_train_plan.c
)
target_link_libraries(gateway_tests PRIVATE gateway_core)
gateway_host_target(gateway_tests)
add_test(NAME gateway_tests COMMAND gateway_tests)

add_executable(contract_fixtures contract/fixtures.c)
target_link_libraries(contract_fixtures PRIVATE gateway_core)
gateway_host_target(contract_fixtures)
