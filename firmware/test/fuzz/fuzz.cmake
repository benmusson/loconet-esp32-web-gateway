get_filename_component(GATEWAY_MAIN "${CMAKE_CURRENT_SOURCE_DIR}/../main" ABSOLUTE)

add_library(fuzz_harness STATIC
    fuzz/fuzz_require.c
    fuzz/fuzz_chunks.c
    fuzz/fuzz_json.c
    fuzz/fuzz_forms.c
    fuzz/fuzz_bodies.c
    fuzz/fuzz_saved.c
    fuzz/fuzz_store.c
    fuzz/fuzz_find.c
    fuzz/fuzz_large.c
    fuzz/fakes/fake_nvs.c
    unit/codec_print.c
    ${GATEWAY_MAIN}/json_store.c
)
target_include_directories(fuzz_harness PUBLIC fuzz fuzz/fakes unit ${GATEWAY_MAIN})
target_link_libraries(fuzz_harness PUBLIC api_codec api_types train lights village perf)
gateway_host_target(fuzz_harness)

add_executable(fuzz_regress fuzz/fuzz_regress.c)
target_link_libraries(fuzz_regress PRIVATE fuzz_harness)
gateway_host_target(fuzz_regress)
add_test(
    NAME fuzz_regress
    COMMAND fuzz_regress ${CMAKE_CURRENT_SOURCE_DIR}/fuzz/corpus ${CMAKE_CURRENT_SOURCE_DIR}/fuzz/regressions
)

if(GATEWAY_FUZZ)
    foreach(target bodies store saved find)
        add_executable(fuzz_${target} fuzz/fuzz_entry.c)
        target_compile_definitions(fuzz_${target} PRIVATE FUZZ_TARGET=fuzz_${target})
        target_link_libraries(fuzz_${target} PRIVATE fuzz_harness)
        gateway_host_target(fuzz_${target})
        target_link_options(fuzz_${target} PRIVATE -fsanitize=fuzzer)
    endforeach()
endif()

add_executable(fuzz_seed fuzz/fuzz_seed.c)
target_link_libraries(fuzz_seed PRIVATE fuzz_harness)
gateway_host_target(fuzz_seed)
