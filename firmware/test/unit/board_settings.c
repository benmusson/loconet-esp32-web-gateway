/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "board_settings.h"

const char board_train_settings[] =
    "{\"train\":{\"address\":2,\"speed_limit\":80,\"functions\":[{\"number\":0,\"label\":\"Lights\""
    ",\"momentary\":false,\"lights\":true}]},\"zones\":[{\"name\":\"Zone 1\",\"sensor\":1,\"statio"
    "n\":false,\"approach_speed\":20,\"stop_delay_s\":3,\"timeout_s\":30},{\"name\":\"Zone 2\",\""
    "sensor\":2,\"station\":false,\"approach_speed\":20,\"stop_delay_s\":3,\"timeout_s\":30},{"
    "\"name\":\"Station\",\"sensor\":3,\"station\":true,\"approach_speed\":20,\"stop_delay_s\":3,"
    "\"timeout_s\":30},{\"name\":\"Zone 4\",\"sensor\":4,\"station\":false,\"approach_speed\":20,"
    "\"stop_delay_s\":3,\"timeout_s\":30},{\"name\":\"Zone 5\",\"sensor\":5,\"station\":false,\"ap"
    "proach_speed\":20,\"stop_delay_s\":3,\"timeout_s\":30},{\"name\":\"Zone 6\",\"sensor\":6,\"s"
    "tation\":false,\"approach_speed\":20,\"stop_delay_s\":3,\"timeout_s\":30},{\"name\":\"Zone"
    " 7\",\"sensor\":7,\"station\":false,\"approach_speed\":20,\"stop_delay_s\":3,\"timeout_s\":"
    "30},{\"name\":\"Zone 8\",\"sensor\":8,\"station\":false,\"approach_speed\":20,\"stop_delay_"
    "s\":3,\"timeout_s\":30}],\"timetable\":{\"regular_speed\":40,\"leisurely_speed\":25,\"expr"
    "ess_speed\":60,\"dwell_min_s\":15,\"dwell_max_s\":45,\"reverse_percent\":30,\"extra_laps"
    "_percent\":25,\"extra_laps_max\":2,\"pace_percent\":50},\"schedule\":{\"enabled\":true,\"d"
    "ays\":[{\"enabled\":true,\"start\":\"17:00\",\"stop\":\"21:00\"},{\"enabled\":true,\"start\":\"1"
    "7:00\",\"stop\":\"21:00\"},{\"enabled\":true,\"start\":\"17:00\",\"stop\":\"21:00\"},{\"enabled\""
    ":true,\"start\":\"17:00\",\"stop\":\"21:00\"},{\"enabled\":true,\"start\":\"17:00\",\"stop\":\"21"
    ":00\"},{\"enabled\":true,\"start\":\"17:00\",\"stop\":\"21:00\"},{\"enabled\":true,\"start\":\"1"
    "7:00\",\"stop\":\"21:00\"}],\"time_zone\":\"EST5EDT,M3.2.0,M11.1.0\"},\"version\":4}";

const char board_lights_settings[] =
    "{\"wled\":{\"enabled\":true,\"address\":\"wled-sim.local:5501\"},\"location\":{\"name\":\"Tre"
    "nton, Ohio, United States\",\"latitude\":3948,\"longitude\":-8446},\"moments\":{\"dusk\":"
    "{\"enabled\":true,\"before_sunset_min\":20,\"gap_s\":30,\"weather\":false},\"lights_out\":"
    "{\"enabled\":true,\"time\":\"23:00\",\"gap_s\":45},\"night_life\":{\"enabled\":true,\"until\":"
    "\"06:30\",\"every_min\":30,\"stay_min\":4},\"house_party\":{\"enabled\":false,\"every_min\":"
    "90,\"party_min\":3}},\"version\":2}";
