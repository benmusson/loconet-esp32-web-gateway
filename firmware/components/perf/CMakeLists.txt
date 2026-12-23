if(ESP_PLATFORM)
    set(PERF_REQUIRES esp_timer)
endif()

idf_component_register(
    SRCS
        "perf_heap.c"
        "perf_time.c"
    INCLUDE_DIRS "include"
    PRIV_REQUIRES ${PERF_REQUIRES}
)
