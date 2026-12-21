cmake_minimum_required(VERSION 3.21)

project(gateway_host_tests LANGUAGES C)

include(FetchContent)
FetchContent_Declare(loconet GIT_REPOSITORY https://github.com/benmusson/loconet-c.git GIT_TAG v0.1.1)
FetchContent_Declare(cjson GIT_REPOSITORY https://github.com/DaveGamble/cJSON.git GIT_TAG v1.7.18 SOURCE_SUBDIR sources-only)
set(LOCONET_BUILD_TESTS OFF CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(loconet cjson)
add_library(cjson STATIC ${cjson_SOURCE_DIR}/cJSON.c)
target_include_directories(cjson PUBLIC ${cjson_SOURCE_DIR})

get_filename_component(GATEWAY_FIRMWARE "${CMAKE_CURRENT_SOURCE_DIR}/.." ABSOLUTE)
get_filename_component(GATEWAY_ROOT "${GATEWAY_FIRMWARE}/.." ABSOLUTE)
set(GATEWAY_MAIN ${GATEWAY_FIRMWARE}/main)
set(GATEWAY_GENERATED ${CMAKE_CURRENT_BINARY_DIR}/generated)
set(API_CODEC ${GATEWAY_FIRMWARE}/components/api_codec)

include(${GATEWAY_ROOT}/tools/generate/cmake/generated.cmake)
generated_check(
    NAME gateway_generated
    ROOT ${GATEWAY_ROOT}
    STAMPS api
    COPY c/api_types.h c/api_types.c
    OUTPUT ${GATEWAY_GENERATED})

include(${API_CODEC}/sources.cmake)
list(TRANSFORM API_CODEC_SOURCES PREPEND ${API_CODEC}/)
add_library(api_codec ${API_CODEC_SOURCES} ${GATEWAY_GENERATED}/c/api_types.c)
add_dependencies(api_codec gateway_generated)
target_include_directories(api_codec PUBLIC ${API_CODEC}/include ${GATEWAY_GENERATED}/c)
target_link_libraries(api_codec PUBLIC cjson)

include(${GATEWAY_MAIN}/core_sources.cmake)
list(TRANSFORM GATEWAY_CORE_SOURCES PREPEND ${GATEWAY_MAIN}/)
add_library(gateway_core ${GATEWAY_CORE_SOURCES})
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

add_executable(contract_fixtures contract/fixtures.c unit/messages.c)
target_include_directories(contract_fixtures PRIVATE unit)
target_link_libraries(contract_fixtures PRIVATE gateway_core)
gateway_host_target(contract_fixtures)
