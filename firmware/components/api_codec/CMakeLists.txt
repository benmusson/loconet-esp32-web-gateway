idf_component_register(
    SRCS
        "api_codec_decode.c"
        "api_codec_value.c"
        "api_codec_encode.c"
        "api_codec_integer.c"
        "api_codec_error.c"
        "api_codec_patterns.c"
        "api_codec_uri.c"
    INCLUDE_DIRS "include"
    REQUIRES json
)
