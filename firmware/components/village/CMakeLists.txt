idf_component_register(
    SRCS
        "village.c"
        "village_saved.c"
        "village_pack.c"
    INCLUDE_DIRS "include"
    REQUIRES api_types api_codec array_count
)
