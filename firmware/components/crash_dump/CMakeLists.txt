idf_component_register(SRCS "crash_dump.c" INCLUDE_DIRS "include" REQUIRES esp_http_server PRIV_REQUIRES espcoredump spi_flash perf)
