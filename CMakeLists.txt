cmake_minimum_required(VERSION 3.16)

if(NOT DEFINED PROJECT_VER)
    set(PROJECT_VER "1.0.0")
endif()
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
idf_build_set_property(COMPILE_DEFINITIONS "LOCONET_SEND_QUEUE_SIZE=32" APPEND)
project(loconet-esp32-web-gateway)
