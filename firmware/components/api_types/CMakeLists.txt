get_filename_component(GATEWAY_ROOT "${CMAKE_CURRENT_LIST_DIR}/../../.." ABSOLUTE)
set(API_TYPES_GENERATED "${CMAKE_CURRENT_BINARY_DIR}/generated")
file(MAKE_DIRECTORY "${API_TYPES_GENERATED}/c")

idf_component_register(
    SRCS "${API_TYPES_GENERATED}/c/api_types.c"
    INCLUDE_DIRS "${API_TYPES_GENERATED}/c"
    REQUIRES api_codec json
)

if(NOT CMAKE_BUILD_EARLY_EXPANSION)
    include("${GATEWAY_ROOT}/packages/generate/cmake/generated.cmake")
    generated_check(
        NAME api_types_generated
        ROOT "${GATEWAY_ROOT}"
        STAMPS api
        COPY c/api_types.h c/api_types.c
        OUTPUT "${API_TYPES_GENERATED}")
    add_dependencies(${COMPONENT_LIB} api_types_generated)
endif()
