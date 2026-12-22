idf_component_register(
    SRCS
        "train.c"
        "train_config.c"
        "train_schedule.c"
        "train_route.c"
        "train_plan.c"
        "train_motion.c"
        "train_sensor.c"
        "train_tick.c"
        "train_estimate.c"
        "train_saved.c"
        "train_saved_migrate.c"
        "train_clock.c"
        "train_learn.c"
        "train_learning.c"
    INCLUDE_DIRS "include"
    REQUIRES api_types api_codec json loconet-esp32
    PRIV_REQUIRES loconet_state
)
