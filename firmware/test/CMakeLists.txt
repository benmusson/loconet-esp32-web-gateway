cmake_minimum_required(VERSION 3.21)

project(gateway_host_tests LANGUAGES C)

include(FetchContent)
FetchContent_Declare(loconet GIT_REPOSITORY https://github.com/benmusson/loconet-c.git GIT_TAG v0.2.1)
FetchContent_Declare(cjson GIT_REPOSITORY https://github.com/DaveGamble/cJSON.git GIT_TAG v1.7.18 SOURCE_SUBDIR sources-only)
set(LOCONET_BUILD_TESTS OFF CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(loconet cjson)
add_library(cjson STATIC ${cjson_SOURCE_DIR}/cJSON.c)
target_include_directories(cjson PUBLIC ${cjson_SOURCE_DIR})
add_library(loconet-esp32 ALIAS loconet)

get_filename_component(GATEWAY_COMPONENTS "${CMAKE_CURRENT_SOURCE_DIR}/../components" ABSOLUTE)

function(gateway_host_target target)
    set_target_properties(${target} PROPERTIES C_STANDARD 11 C_STANDARD_REQUIRED ON C_EXTENSIONS OFF)
    target_compile_options(${target} PRIVATE -Wall -Wextra -Wpedantic -Werror)
    if(GATEWAY_FUZZ)
        target_compile_options(${target} PRIVATE -fsanitize=fuzzer-no-link,address,undefined -fno-sanitize-recover=all)
        target_link_options(${target} PRIVATE -fsanitize=address,undefined)
    elseif(GATEWAY_SANITIZE)
        target_compile_options(${target} PRIVATE -fsanitize=address,undefined -fno-sanitize-recover=all)
        target_link_options(${target} PRIVATE -fsanitize=address,undefined)
    endif()
endfunction()

function(idf_component_register)
    cmake_parse_arguments(ARG "" "" "SRCS;INCLUDE_DIRS;REQUIRES;PRIV_REQUIRES" ${ARGN})
    get_filename_component(name "${CMAKE_CURRENT_SOURCE_DIR}" NAME)
    if(NOT ARG_SRCS)
        add_library(${name} INTERFACE)
        target_include_directories(${name} INTERFACE ${ARG_INCLUDE_DIRS})
        return()
    endif()
    add_library(${name} ${ARG_SRCS})
    target_include_directories(${name} PUBLIC ${ARG_INCLUDE_DIRS})
    target_link_libraries(${name} PUBLIC ${ARG_REQUIRES} PRIVATE ${ARG_PRIV_REQUIRES})
    gateway_host_target(${name})
    set(COMPONENT_LIB ${name} PARENT_SCOPE)
endfunction()

foreach(component array_count local_clock xorshift perf api_codec frame_ring settings api_types loconet_state train wled lights village gateway_state api_map)
    add_subdirectory(${GATEWAY_COMPONENTS}/${component} ${component})
endforeach()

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
    unit/test_perf.c
    unit/test_api_codec_stream.c
    unit/test_api_map.c
    unit/test_api_map_snapshot.c
    unit/test_settings.c
    unit/test_api_map_train.c
    unit/test_train_saved.c
    unit/train_harness.c
    unit/test_train.c
    unit/test_train_service.c
    unit/test_train_plan.c
    unit/test_train_learn.c
    unit/wled_effect_names.c
    unit/test_lights.c
    unit/test_lights_saved.c
    unit/test_lights_message.c
    unit/test_lights_schedule.c
    unit/test_frame_ring.c
    unit/test_wled_ws.c
    unit/test_wled.c
    unit/test_lights_moments.c
    unit/test_village_saved.c
    unit/test_saved_forms.c
    unit/village_worst.c
    unit/village_board_v5.c
    unit/json_codec.c
    unit/codec_print.c
    unit/board_settings.c
    unit/heap_watch.c
    unit/test_no_heap.c
)
target_include_directories(gateway_tests PRIVATE ${GATEWAY_COMPONENTS}/loconet_state ${GATEWAY_COMPONENTS}/train)
target_link_libraries(gateway_tests PRIVATE loconet_state train lights village api_map settings perf frame_ring cjson)
target_link_options(gateway_tests PRIVATE -Wl,--wrap=malloc,--wrap=calloc,--wrap=realloc)
gateway_host_target(gateway_tests)
add_test(NAME gateway_tests COMMAND gateway_tests)

add_executable(
    contract_fixtures contract/fixtures.c unit/messages.c unit/wled_effect_names.c unit/train_harness.c unit/json_codec.c
)
target_include_directories(contract_fixtures PRIVATE unit)
target_link_libraries(contract_fixtures PRIVATE api_map lights village cjson)
gateway_host_target(contract_fixtures)

add_executable(
    conformance
    conformance/conformance.c
    conformance/conformance_match.c
    conformance/conformance_values.c
    conformance/conformance_pure.c
    conformance/conformance_train.c
    conformance/conformance_lights.c
    unit/json_codec.c
)
target_include_directories(conformance PRIVATE unit ${GATEWAY_COMPONENTS}/train)
target_link_libraries(conformance PRIVATE train lights api_map cjson)
gateway_host_target(conformance)
add_test(NAME conformance COMMAND conformance ${CMAKE_CURRENT_SOURCE_DIR}/vectors)

include(fuzz/fuzz.cmake)
