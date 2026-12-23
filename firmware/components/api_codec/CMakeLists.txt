idf_component_register(
    SRCS
        "api_codec_reader.c"
        "api_codec_read.c"
        "api_codec_read_value.c"
        "api_codec_writer.c"
        "api_codec_write.c"
        "api_codec_find.c"
        "api_codec_stream.c"
        "api_codec_list.c"
        "api_codec_each.c"
        "api_codec_saved.c"
        "api_codec_integer.c"
        "api_codec_error.c"
        "api_codec_patterns.c"
        "api_codec_uri.c"
    INCLUDE_DIRS "include"
    REQUIRES array_count perf
)
