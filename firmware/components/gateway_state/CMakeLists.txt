idf_component_register(
    SRCS "gateway_state.c"
    INCLUDE_DIRS "include"
    REQUIRES loconet_state train
)
