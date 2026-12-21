include("${CMAKE_CURRENT_LIST_DIR}/sources.cmake")

idf_component_register(
    SRCS ${API_CODEC_SOURCES}
    INCLUDE_DIRS "include"
    REQUIRES json
)
