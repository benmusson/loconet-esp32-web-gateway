cmake_minimum_required(VERSION 3.16)

project(gateway_host_tests LANGUAGES C)

include(FetchContent)
FetchContent_Declare(loconet GIT_REPOSITORY https://github.com/benmusson/loconet-c.git GIT_TAG v0.1.1)
FetchContent_Declare(cjson GIT_REPOSITORY https://github.com/DaveGamble/cJSON.git GIT_TAG v1.7.18 SOURCE_SUBDIR sources-only)
set(LOCONET_BUILD_TESTS OFF CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(loconet cjson)
add_library(cjson STATIC ${cjson_SOURCE_DIR}/cJSON.c)
target_include_directories(cjson PUBLIC ${cjson_SOURCE_DIR})

set(GATEWAY_MAIN ${CMAKE_CURRENT_SOURCE_DIR}/../main)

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
    ${GATEWAY_MAIN}/json_layout.c
    ${GATEWAY_MAIN}/json_throttle.c
    ${GATEWAY_MAIN}/json_packet.c
    ${GATEWAY_MAIN}/json_status.c
    ${GATEWAY_MAIN}/json_event.c
    ${GATEWAY_MAIN}/json_request.c
    ${GATEWAY_MAIN}/json_train.c
    ${GATEWAY_MAIN}/json_train_config.c
    ${GATEWAY_MAIN}/json_train_parse.c
)
target_include_directories(gateway_core PUBLIC ${GATEWAY_MAIN})
target_link_libraries(gateway_core PUBLIC loconet cjson)

function(gateway_host_target target)
    set_target_properties(${target} PROPERTIES C_STANDARD 11 C_STANDARD_REQUIRED ON C_EXTENSIONS OFF)
    target_compile_options(${target} PRIVATE -Wall -Wextra -Wpedantic -Werror)
    if(GATEWAY_SANITIZE)
        target_compile_options(${target} PRIVATE -fsanitize=address,undefined -fno-sanitize-recover=all)
        target_link_options(${target} PRIVATE -fsanitize=address,undefined)
    endif()
endfunction()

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
    unit/test_json_request.c
    unit/train_harness.c
    unit/test_train.c
    unit/test_train_service.c
    unit/test_train_plan.c
    unit/test_json_train.c
)
target_link_libraries(gateway_tests PRIVATE gateway_core)
gateway_host_target(gateway_tests)
add_test(NAME gateway_tests COMMAND gateway_tests)

add_executable(contract_fixtures contract/fixtures.c)
target_link_libraries(contract_fixtures PRIVATE gateway_core)
gateway_host_target(contract_fixtures)
