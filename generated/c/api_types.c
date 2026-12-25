/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Generated from packages/api/src by npm run generate. Do not edit. */
/* Input sha256: 609118aff8ddebfbe9eb3d792cc1679194fea7ec0edbb0f580826ad76426c0ba */

#include "api_types.h"

static const ApiCodecField api_status_firmware_fields[] = {
    {
        .name = "version",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiStatusFirmware, version),
    },
    {
        .name = "idf",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiStatusFirmware, idf),
    },
    {
        .name = "built",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiStatusFirmware, built),
    },
};

const ApiCodecType api_status_firmware_codec = {
    .fields = api_status_firmware_fields,
    .field_count = sizeof(api_status_firmware_fields) / sizeof(api_status_firmware_fields[0]),
    .size = sizeof(ApiStatusFirmware),
};

static const ApiCodecField api_task_stack_fields[] = {
    {
        .name = "name",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiTaskStack, name),
    },
    {
        .name = "min_free_stack",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiTaskStack, min_free_stack),
    },
};

const ApiCodecType api_task_stack_codec = {
    .fields = api_task_stack_fields,
    .field_count = sizeof(api_task_stack_fields) / sizeof(api_task_stack_fields[0]),
    .size = sizeof(ApiTaskStack),
};

const char *const api_status_system_ota_state_names[API_STATUS_SYSTEM_OTA_STATE_COUNT] = {
    [API_STATUS_SYSTEM_OTA_STATE_NEW] = "new",
    [API_STATUS_SYSTEM_OTA_STATE_PENDING_VERIFY] = "pending_verify",
    [API_STATUS_SYSTEM_OTA_STATE_VALID] = "valid",
    [API_STATUS_SYSTEM_OTA_STATE_INVALID] = "invalid",
    [API_STATUS_SYSTEM_OTA_STATE_ABORTED] = "aborted",
    [API_STATUS_SYSTEM_OTA_STATE_UNDEFINED] = "undefined",
};

static const ApiCodecEnum api_status_system_ota_state_enum = {
    .names = api_status_system_ota_state_names,
    .count = API_STATUS_SYSTEM_OTA_STATE_COUNT,
};

const char *const api_clock_source_names[API_CLOCK_SOURCE_COUNT] = {
    [API_CLOCK_SOURCE_NETWORK] = "network",
    [API_CLOCK_SOURCE_MANUAL] = "manual",
    [API_CLOCK_SOURCE_UNSET] = "unset",
};

static const ApiCodecEnum api_clock_source_enum = {
    .names = api_clock_source_names,
    .count = API_CLOCK_SOURCE_COUNT,
};

static const ApiCodecArray api_status_system_tasks_array = {
    .min_items = 0,
    .max_items = 16,
    .counted = true,
    .count_offset = offsetof(ApiStatusSystem, tasks_count),
};

static const ApiCodecField api_status_system_fields[] = {
    {
        .name = "uptime_ms",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusSystem, uptime_ms),
    },
    {
        .name = "free_heap",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusSystem, free_heap),
    },
    {
        .name = "min_free_heap",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusSystem, min_free_heap),
    },
    {
        .name = "largest_free_block",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusSystem, largest_free_block),
    },
    {
        .name = "tasks",
        .kind = API_CODEC_OBJECT,
        API_CODEC_ITEMS(ApiStatusSystem, tasks),
        .array = &api_status_system_tasks_array,
        .rule.type = &api_task_stack_codec,
    },
    {
        .name = "reset_reason",
        .kind = API_CODEC_TEXT_POINTER,
        API_CODEC_MEMBER(ApiStatusSystem, reset_reason),
    },
    {
        .name = "partition",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiStatusSystem, partition),
    },
    {
        .name = "ota_state",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiStatusSystem, ota_state),
        .rule.enumeration = &api_status_system_ota_state_enum,
    },
    {
        .name = "crash_dump",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiStatusSystem, crash_dump),
    },
    {
        .name = "time",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiStatusSystem, time),
        .has_offset = offsetof(ApiStatusSystem, has_time),
    },
    {
        .name = "clock",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiStatusSystem, clock),
        .rule.enumeration = &api_clock_source_enum,
    },
};

const ApiCodecType api_status_system_codec = {
    .fields = api_status_system_fields,
    .field_count = sizeof(api_status_system_fields) / sizeof(api_status_system_fields[0]),
    .size = sizeof(ApiStatusSystem),
};

static const ApiCodecField api_status_network_station_fields[] = {
    {
        .name = "configured",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiStatusNetworkStation, configured),
    },
    {
        .name = "connected",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiStatusNetworkStation, connected),
    },
    {
        .name = "ssid",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiStatusNetworkStation, ssid),
    },
    {
        .name = "ip",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiStatusNetworkStation, ip),
    },
    {
        .name = "rssi",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusNetworkStation, rssi),
    },
};

const ApiCodecType api_status_network_station_codec = {
    .fields = api_status_network_station_fields,
    .field_count = sizeof(api_status_network_station_fields) / sizeof(api_status_network_station_fields[0]),
    .size = sizeof(ApiStatusNetworkStation),
};

static const ApiCodecField api_status_network_access_point_fields[] = {
    {
        .name = "active",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiStatusNetworkAccessPoint, active),
    },
    {
        .name = "ssid",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiStatusNetworkAccessPoint, ssid),
    },
    {
        .name = "ip",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiStatusNetworkAccessPoint, ip),
    },
};

const ApiCodecType api_status_network_access_point_codec = {
    .fields = api_status_network_access_point_fields,
    .field_count = sizeof(api_status_network_access_point_fields) / sizeof(api_status_network_access_point_fields[0]),
    .size = sizeof(ApiStatusNetworkAccessPoint),
};

static const ApiCodecField api_status_network_fields[] = {
    {
        .name = "hostname",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiStatusNetwork, hostname),
    },
    {
        .name = "station",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiStatusNetwork, station),
        .rule.type = &api_status_network_station_codec,
    },
    {
        .name = "access_point",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiStatusNetwork, access_point),
        .rule.type = &api_status_network_access_point_codec,
    },
};

const ApiCodecType api_status_network_codec = {
    .fields = api_status_network_fields,
    .field_count = sizeof(api_status_network_fields) / sizeof(api_status_network_fields[0]),
    .size = sizeof(ApiStatusNetwork),
};

static const ApiCodecField api_status_loconet_fields[] = {
    {
        .name = "received",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusLoconet, received),
    },
    {
        .name = "sent",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusLoconet, sent),
    },
    {
        .name = "bad_checksums",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusLoconet, bad_checksums),
    },
    {
        .name = "dropped_packets",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusLoconet, dropped_packets),
    },
    {
        .name = "busy_messages",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusLoconet, busy_messages),
    },
    {
        .name = "collisions",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusLoconet, collisions),
    },
    {
        .name = "throttle_id",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatusLoconet, throttle_id),
    },
    {
        .name = "last_packet_ms",
        .kind = API_CODEC_SIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiStatusLoconet, last_packet_ms),
        .has_offset = offsetof(ApiStatusLoconet, has_last_packet_ms),
    },
};

const ApiCodecType api_status_loconet_codec = {
    .fields = api_status_loconet_fields,
    .field_count = sizeof(api_status_loconet_fields) / sizeof(api_status_loconet_fields[0]),
    .size = sizeof(ApiStatusLoconet),
};

static const ApiCodecField api_status_fields[] = {
    {
        .name = "firmware",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiStatus, firmware),
        .rule.type = &api_status_firmware_codec,
    },
    {
        .name = "system",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiStatus, system),
        .rule.type = &api_status_system_codec,
    },
    {
        .name = "network",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiStatus, network),
        .rule.type = &api_status_network_codec,
    },
    {
        .name = "loconet",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiStatus, loconet),
        .rule.type = &api_status_loconet_codec,
    },
    {
        .name = "clients",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiStatus, clients),
    },
};

const ApiCodecType api_status_codec = {
    .fields = api_status_fields,
    .field_count = sizeof(api_status_fields) / sizeof(api_status_fields[0]),
    .size = sizeof(ApiStatus),
};

const char *const api_power_state_names[API_POWER_STATE_COUNT] = {
    [API_POWER_STATE_ON] = "on",
    [API_POWER_STATE_OFF] = "off",
    [API_POWER_STATE_EMERGENCY_STOP] = "emergency_stop",
    [API_POWER_STATE_UNKNOWN] = "unknown",
};

static const ApiCodecEnum api_power_state_enum = {
    .names = api_power_state_names,
    .count = API_POWER_STATE_COUNT,
};

static const ApiCodecField api_power_fields[] = {
    {
        .name = "state",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiPower, state),
        .rule.enumeration = &api_power_state_enum,
    },
    {
        .name = "updated_ms",
        .kind = API_CODEC_SIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiPower, updated_ms),
        .has_offset = offsetof(ApiPower, has_updated_ms),
    },
};

const ApiCodecType api_power_codec = {
    .fields = api_power_fields,
    .field_count = sizeof(api_power_fields) / sizeof(api_power_fields[0]),
    .size = sizeof(ApiPower),
};

const char *const api_set_power_body_state_names[API_SET_POWER_BODY_STATE_COUNT] = {
    [API_SET_POWER_BODY_STATE_ON] = "on",
    [API_SET_POWER_BODY_STATE_OFF] = "off",
    [API_SET_POWER_BODY_STATE_EMERGENCY_STOP] = "emergency_stop",
};

static const ApiCodecEnum api_set_power_body_state_enum = {
    .names = api_set_power_body_state_names,
    .count = API_SET_POWER_BODY_STATE_COUNT,
};

static const ApiCodecField api_set_power_body_fields[] = {
    {
        .name = "state",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiSetPowerBody, state),
        .rule.enumeration = &api_set_power_body_state_enum,
    },
};

const ApiCodecType api_set_power_body_codec = {
    .fields = api_set_power_body_fields,
    .field_count = sizeof(api_set_power_body_fields) / sizeof(api_set_power_body_fields[0]),
    .size = sizeof(ApiSetPowerBody),
};

const char *const api_slot_status_activity_names[API_SLOT_STATUS_ACTIVITY_COUNT] = {
    [API_SLOT_STATUS_ACTIVITY_FREE] = "free",
    [API_SLOT_STATUS_ACTIVITY_COMMON] = "common",
    [API_SLOT_STATUS_ACTIVITY_IDLE] = "idle",
    [API_SLOT_STATUS_ACTIVITY_IN_USE] = "in_use",
};

static const ApiCodecEnum api_slot_status_activity_enum = {
    .names = api_slot_status_activity_names,
    .count = API_SLOT_STATUS_ACTIVITY_COUNT,
};

const char *const api_slot_status_consist_names[API_SLOT_STATUS_CONSIST_COUNT] = {
    [API_SLOT_STATUS_CONSIST_NONE] = "none",
    [API_SLOT_STATUS_CONSIST_TOP] = "top",
    [API_SLOT_STATUS_CONSIST_MID] = "mid",
    [API_SLOT_STATUS_CONSIST_MEMBER] = "member",
};

static const ApiCodecEnum api_slot_status_consist_enum = {
    .names = api_slot_status_consist_names,
    .count = API_SLOT_STATUS_CONSIST_COUNT,
};

const char *const api_speed_steps_names[API_SPEED_STEPS_COUNT] = {
    [API_SPEED_STEPS_28] = "28",
    [API_SPEED_STEPS_28_TRINARY] = "28_trinary",
    [API_SPEED_STEPS_14] = "14",
    [API_SPEED_STEPS_128] = "128",
};

static const ApiCodecEnum api_speed_steps_enum = {
    .names = api_speed_steps_names,
    .count = API_SPEED_STEPS_COUNT,
};

static const ApiCodecField api_slot_status_fields[] = {
    {
        .name = "activity",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiSlotStatus, activity),
        .rule.enumeration = &api_slot_status_activity_enum,
    },
    {
        .name = "consist",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiSlotStatus, consist),
        .rule.enumeration = &api_slot_status_consist_enum,
    },
    {
        .name = "speed_steps",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiSlotStatus, speed_steps),
        .rule.enumeration = &api_speed_steps_enum,
    },
    {
        .name = "advanced_consisting",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiSlotStatus, advanced_consisting),
    },
};

const ApiCodecType api_slot_status_codec = {
    .fields = api_slot_status_fields,
    .field_count = sizeof(api_slot_status_fields) / sizeof(api_slot_status_fields[0]),
    .size = sizeof(ApiSlotStatus),
};

const char *const api_direction_names[API_DIRECTION_COUNT] = {
    [API_DIRECTION_FORWARD] = "forward",
    [API_DIRECTION_REVERSE] = "reverse",
};

static const ApiCodecEnum api_direction_enum = {
    .names = api_direction_names,
    .count = API_DIRECTION_COUNT,
};

static const ApiCodecField api_slot_track_fields[] = {
    {
        .name = "power",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiSlotTrack, power),
    },
    {
        .name = "running",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiSlotTrack, running),
    },
    {
        .name = "loconet_1_1",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiSlotTrack, loconet_1_1),
    },
    {
        .name = "programming_busy",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiSlotTrack, programming_busy),
    },
};

const ApiCodecType api_slot_track_codec = {
    .fields = api_slot_track_fields,
    .field_count = sizeof(api_slot_track_fields) / sizeof(api_slot_track_fields[0]),
    .size = sizeof(ApiSlotTrack),
};

static const ApiCodecArray api_slot_functions_array = {
    .min_items = 13,
    .max_items = 13,
};

static const ApiCodecField api_slot_fields[] = {
    {
        .name = "slot",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiSlot, slot),
    },
    {
        .name = "status",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiSlot, status),
        .rule.type = &api_slot_status_codec,
    },
    {
        .name = "address",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiSlot, address),
    },
    {
        .name = "speed",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiSlot, speed),
    },
    {
        .name = "direction",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiSlot, direction),
        .rule.enumeration = &api_direction_enum,
    },
    {
        .name = "functions",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_ITEMS(ApiSlot, functions),
        .has_offset = offsetof(ApiSlot, has_functions),
        .array = &api_slot_functions_array,
    },
    {
        .name = "track",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiSlot, track),
        .rule.type = &api_slot_track_codec,
    },
    {
        .name = "throttle_id",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiSlot, throttle_id),
    },
    {
        .name = "updated_ms",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiSlot, updated_ms),
    },
};

const ApiCodecType api_slot_codec = {
    .fields = api_slot_fields,
    .field_count = sizeof(api_slot_fields) / sizeof(api_slot_fields[0]),
    .size = sizeof(ApiSlot),
};

bool api_slot_list_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiSlotList *const list = value;
    ApiSlot item;
    bool first = true;
    api_codec_write_raw(writer, "[", 1);
    while (list->next && list->next(list->context, &item)) {
        if (!first) api_codec_write_raw(writer, ",", 1);
        first = false;
        api_codec_write(&api_slot_codec, &item, writer, NULL);
    }
    api_codec_write_raw(writer, "]", 1);
    return !writer->failed;
}

static const ApiCodecField api_scan_slots_response_fields[] = {
    {
        .name = "slots",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiScanSlotsResponse, slots),
    },
};

const ApiCodecType api_scan_slots_response_codec = {
    .fields = api_scan_slots_response_fields,
    .field_count = sizeof(api_scan_slots_response_fields) / sizeof(api_scan_slots_response_fields[0]),
    .size = sizeof(ApiScanSlotsResponse),
};

const char *const api_switch_direction_names[API_SWITCH_DIRECTION_COUNT] = {
    [API_SWITCH_DIRECTION_CLOSED] = "closed",
    [API_SWITCH_DIRECTION_THROWN] = "thrown",
};

static const ApiCodecEnum api_switch_direction_enum = {
    .names = api_switch_direction_names,
    .count = API_SWITCH_DIRECTION_COUNT,
};

static const ApiCodecField api_switch_fields[] = {
    {
        .name = "address",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiSwitch, address),
    },
    {
        .name = "direction",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiSwitch, direction),
        .rule.enumeration = &api_switch_direction_enum,
    },
    {
        .name = "updated_ms",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiSwitch, updated_ms),
    },
};

const ApiCodecType api_switch_codec = {
    .fields = api_switch_fields,
    .field_count = sizeof(api_switch_fields) / sizeof(api_switch_fields[0]),
    .size = sizeof(ApiSwitch),
};

bool api_switch_list_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiSwitchList *const list = value;
    ApiSwitch item;
    bool first = true;
    api_codec_write_raw(writer, "[", 1);
    while (list->next && list->next(list->context, &item)) {
        if (!first) api_codec_write_raw(writer, ",", 1);
        first = false;
        api_codec_write(&api_switch_codec, &item, writer, NULL);
    }
    api_codec_write_raw(writer, "]", 1);
    return !writer->failed;
}

static const ApiCodecField api_set_switch_body_fields[] = {
    {
        .name = "direction",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiSetSwitchBody, direction),
        .rule.enumeration = &api_switch_direction_enum,
    },
};

const ApiCodecType api_set_switch_body_codec = {
    .fields = api_set_switch_body_fields,
    .field_count = sizeof(api_set_switch_body_fields) / sizeof(api_set_switch_body_fields[0]),
    .size = sizeof(ApiSetSwitchBody),
};

static const ApiCodecField api_set_switch_response_fields[] = {
    {
        .name = "address",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiSetSwitchResponse, address),
    },
    {
        .name = "direction",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiSetSwitchResponse, direction),
        .rule.enumeration = &api_switch_direction_enum,
    },
};

const ApiCodecType api_set_switch_response_codec = {
    .fields = api_set_switch_response_fields,
    .field_count = sizeof(api_set_switch_response_fields) / sizeof(api_set_switch_response_fields[0]),
    .size = sizeof(ApiSetSwitchResponse),
};

const char *const api_sensor_source_names[API_SENSOR_SOURCE_COUNT] = {
    [API_SENSOR_SOURCE_AUX] = "aux",
    [API_SENSOR_SOURCE_SWITCH] = "switch",
};

static const ApiCodecEnum api_sensor_source_enum = {
    .names = api_sensor_source_names,
    .count = API_SENSOR_SOURCE_COUNT,
};

const char *const api_sensor_state_names[API_SENSOR_STATE_COUNT] = {
    [API_SENSOR_STATE_ON] = "on",
    [API_SENSOR_STATE_OFF] = "off",
};

static const ApiCodecEnum api_sensor_state_enum = {
    .names = api_sensor_state_names,
    .count = API_SENSOR_STATE_COUNT,
};

static const ApiCodecField api_sensor_fields[] = {
    {
        .name = "address",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiSensor, address),
    },
    {
        .name = "source",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiSensor, source),
        .rule.enumeration = &api_sensor_source_enum,
    },
    {
        .name = "state",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiSensor, state),
        .rule.enumeration = &api_sensor_state_enum,
    },
    {
        .name = "updated_ms",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiSensor, updated_ms),
    },
};

const ApiCodecType api_sensor_codec = {
    .fields = api_sensor_fields,
    .field_count = sizeof(api_sensor_fields) / sizeof(api_sensor_fields[0]),
    .size = sizeof(ApiSensor),
};

bool api_sensor_list_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiSensorList *const list = value;
    ApiSensor item;
    bool first = true;
    api_codec_write_raw(writer, "[", 1);
    while (list->next && list->next(list->context, &item)) {
        if (!first) api_codec_write_raw(writer, ",", 1);
        first = false;
        api_codec_write(&api_sensor_codec, &item, writer, NULL);
    }
    api_codec_write_raw(writer, "]", 1);
    return !writer->failed;
}

const char *const api_throttle_state_names[API_THROTTLE_STATE_COUNT] = {
    [API_THROTTLE_STATE_REQUESTING] = "requesting",
    [API_THROTTLE_STATE_CLAIMING] = "claiming",
    [API_THROTTLE_STATE_IN_USE] = "in_use",
    [API_THROTTLE_STATE_FAILED] = "failed",
    [API_THROTTLE_STATE_LOST] = "lost",
    [API_THROTTLE_STATE_RELEASED] = "released",
};

static const ApiCodecEnum api_throttle_state_enum = {
    .names = api_throttle_state_names,
    .count = API_THROTTLE_STATE_COUNT,
};

const char *const api_throttle_error_names[API_THROTTLE_ERROR_COUNT] = {
    [API_THROTTLE_ERROR_NO_FREE_SLOT] = "no_free_slot",
    [API_THROTTLE_ERROR_IN_USE] = "in_use",
    [API_THROTTLE_ERROR_REFUSED] = "refused",
    [API_THROTTLE_ERROR_TIMEOUT] = "timeout",
    [API_THROTTLE_ERROR_SEND_FAILED] = "send_failed",
};

static const ApiCodecEnum api_throttle_error_enum = {
    .names = api_throttle_error_names,
    .count = API_THROTTLE_ERROR_COUNT,
};

static const ApiCodecArray api_throttle_functions_array = {
    .min_items = 29,
    .max_items = 29,
};

static const ApiCodecField api_throttle_fields[] = {
    {
        .name = "address",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiThrottle, address),
    },
    {
        .name = "state",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiThrottle, state),
        .rule.enumeration = &api_throttle_state_enum,
    },
    {
        .name = "error",
        .kind = API_CODEC_ENUM,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiThrottle, error),
        .has_offset = offsetof(ApiThrottle, has_error),
        .rule.enumeration = &api_throttle_error_enum,
    },
    {
        .name = "slot",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiThrottle, slot),
        .has_offset = offsetof(ApiThrottle, has_slot),
    },
    {
        .name = "speed",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiThrottle, speed),
    },
    {
        .name = "emergency_stop",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiThrottle, emergency_stop),
    },
    {
        .name = "direction",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiThrottle, direction),
        .rule.enumeration = &api_direction_enum,
    },
    {
        .name = "functions",
        .kind = API_CODEC_BOOL,
        API_CODEC_ITEMS(ApiThrottle, functions),
        .array = &api_throttle_functions_array,
    },
    {
        .name = "speed_steps",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiThrottle, speed_steps),
        .rule.enumeration = &api_speed_steps_enum,
    },
};

const ApiCodecType api_throttle_codec = {
    .fields = api_throttle_fields,
    .field_count = sizeof(api_throttle_fields) / sizeof(api_throttle_fields[0]),
    .size = sizeof(ApiThrottle),
};

bool api_throttle_list_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiThrottleList *const list = value;
    ApiThrottle item;
    bool first = true;
    api_codec_write_raw(writer, "[", 1);
    while (list->next && list->next(list->context, &item)) {
        if (!first) api_codec_write_raw(writer, ",", 1);
        first = false;
        api_codec_write(&api_throttle_codec, &item, writer, NULL);
    }
    api_codec_write_raw(writer, "]", 1);
    return !writer->failed;
}

static const ApiCodecRange api_range_0_9999 = {.minimum = 0, .maximum = 9999};

static const ApiCodecField api_acquire_throttle_body_fields[] = {
    {
        .name = "address",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiAcquireThrottleBody, address),
        .rule.range = &api_range_0_9999,
    },
    {
        .name = "steal",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_OPTIONAL | API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiAcquireThrottleBody, steal),
        .has_offset = offsetof(ApiAcquireThrottleBody, has_steal),
    },
};

const ApiAcquireThrottleBody api_acquire_throttle_body_default = {
    .has_steal = true,
    .steal = false,
};

const ApiCodecType api_acquire_throttle_body_codec = {
    .fields = api_acquire_throttle_body_fields,
    .field_count = sizeof(api_acquire_throttle_body_fields) / sizeof(api_acquire_throttle_body_fields[0]),
    .size = sizeof(ApiAcquireThrottleBody),
    .defaults = &api_acquire_throttle_body_default,
};

static const ApiCodecRange api_range_0_126 = {.minimum = 0, .maximum = 126};

static const ApiCodecRange api_range_0_28 = {.minimum = 0, .maximum = 28};

static const ApiCodecField api_drive_throttle_body_fields[] = {
    {
        .name = "speed",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_OPTIONAL,
        API_CODEC_MEMBER(ApiDriveThrottleBody, speed),
        .has_offset = offsetof(ApiDriveThrottleBody, has_speed),
        .rule.range = &api_range_0_126,
    },
    {
        .name = "direction",
        .kind = API_CODEC_ENUM,
        .flags = API_CODEC_OPTIONAL,
        API_CODEC_MEMBER(ApiDriveThrottleBody, direction),
        .has_offset = offsetof(ApiDriveThrottleBody, has_direction),
        .rule.enumeration = &api_direction_enum,
    },
    {
        .name = "emergency_stop",
        .kind = API_CODEC_TRUE,
        .flags = API_CODEC_OPTIONAL,
        .has_offset = offsetof(ApiDriveThrottleBody, has_emergency_stop),
    },
    {
        .name = "functions",
        .kind = API_CODEC_FLAGS,
        .flags = API_CODEC_OPTIONAL,
        API_CODEC_MEMBER(ApiDriveThrottleBody, functions),
        .has_offset = offsetof(ApiDriveThrottleBody, has_functions),
        .rule.range = &api_range_0_28,
    },
};

const ApiCodecType api_drive_throttle_body_codec = {
    .fields = api_drive_throttle_body_fields,
    .field_count = sizeof(api_drive_throttle_body_fields) / sizeof(api_drive_throttle_body_fields[0]),
    .size = sizeof(ApiDriveThrottleBody),
};

const char *const api_train_status_state_names[API_TRAIN_STATUS_STATE_COUNT] = {
    [API_TRAIN_STATUS_STATE_STOPPED] = "stopped",
    [API_TRAIN_STATUS_STATE_STARTING] = "starting",
    [API_TRAIN_STATUS_STATE_LOCATING] = "locating",
    [API_TRAIN_STATUS_STATE_RUNNING] = "running",
    [API_TRAIN_STATUS_STATE_ARRIVING] = "arriving",
    [API_TRAIN_STATUS_STATE_BOARDING] = "boarding",
    [API_TRAIN_STATUS_STATE_STALLED] = "stalled",
};

static const ApiCodecEnum api_train_status_state_enum = {
    .names = api_train_status_state_names,
    .count = API_TRAIN_STATUS_STATE_COUNT,
};

const char *const api_train_status_mode_names[API_TRAIN_STATUS_MODE_COUNT] = {
    [API_TRAIN_STATUS_MODE_TIMETABLE] = "timetable",
    [API_TRAIN_STATUS_MODE_MANUAL] = "manual",
};

static const ApiCodecEnum api_train_status_mode_enum = {
    .names = api_train_status_mode_names,
    .count = API_TRAIN_STATUS_MODE_COUNT,
};

const char *const api_train_pace_names[API_TRAIN_PACE_COUNT] = {
    [API_TRAIN_PACE_LEISURELY] = "leisurely",
    [API_TRAIN_PACE_REGULAR] = "regular",
    [API_TRAIN_PACE_EXPRESS] = "express",
};

static const ApiCodecEnum api_train_pace_enum = {
    .names = api_train_pace_names,
    .count = API_TRAIN_PACE_COUNT,
};

static const ApiCodecField api_train_trip_fields[] = {
    {
        .name = "from",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainTrip, from),
        .has_offset = offsetof(ApiTrainTrip, has_from),
    },
    {
        .name = "to",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiTrainTrip, to),
    },
    {
        .name = "direction",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiTrainTrip, direction),
        .rule.enumeration = &api_direction_enum,
    },
    {
        .name = "pace",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiTrainTrip, pace),
        .rule.enumeration = &api_train_pace_enum,
    },
    {
        .name = "laps",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiTrainTrip, laps),
    },
    {
        .name = "departs_in_ms",
        .kind = API_CODEC_SIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainTrip, departs_in_ms),
        .has_offset = offsetof(ApiTrainTrip, has_departs_in_ms),
    },
    {
        .name = "arrives_in_ms",
        .kind = API_CODEC_SIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainTrip, arrives_in_ms),
        .has_offset = offsetof(ApiTrainTrip, has_arrives_in_ms),
    },
};

const ApiCodecType api_train_trip_codec = {
    .fields = api_train_trip_fields,
    .field_count = sizeof(api_train_trip_fields) / sizeof(api_train_trip_fields[0]),
    .size = sizeof(ApiTrainTrip),
};

const char *const api_train_status_problem_names[API_TRAIN_STATUS_PROBLEM_COUNT] = {
    [API_TRAIN_STATUS_PROBLEM_STALLED] = "stalled",
    [API_TRAIN_STATUS_PROBLEM_NOT_FOUND] = "not_found",
    [API_TRAIN_STATUS_PROBLEM_POWER_OFF] = "power_off",
    [API_TRAIN_STATUS_PROBLEM_NO_CONTROL] = "no_control",
    [API_TRAIN_STATUS_PROBLEM_TAKEN_OVER] = "taken_over",
    [API_TRAIN_STATUS_PROBLEM_ZONE_SKIPPED] = "zone_skipped",
};

static const ApiCodecEnum api_train_status_problem_enum = {
    .names = api_train_status_problem_names,
    .count = API_TRAIN_STATUS_PROBLEM_COUNT,
};

static const ApiCodecField api_train_zone_stats_fields[] = {
    {
        .name = "entered_ms",
        .kind = API_CODEC_SIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainZoneStats, entered_ms),
        .has_offset = offsetof(ApiTrainZoneStats, has_entered_ms),
    },
    {
        .name = "last_ms",
        .kind = API_CODEC_SIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainZoneStats, last_ms),
        .has_offset = offsetof(ApiTrainZoneStats, has_last_ms),
    },
    {
        .name = "average_ms",
        .kind = API_CODEC_SIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainZoneStats, average_ms),
        .has_offset = offsetof(ApiTrainZoneStats, has_average_ms),
    },
};

const ApiCodecType api_train_zone_stats_codec = {
    .fields = api_train_zone_stats_fields,
    .field_count = sizeof(api_train_zone_stats_fields) / sizeof(api_train_zone_stats_fields[0]),
    .size = sizeof(ApiTrainZoneStats),
};

const char *const api_weekday_names[API_WEEKDAY_COUNT] = {
    [API_WEEKDAY_MONDAY] = "monday",
    [API_WEEKDAY_TUESDAY] = "tuesday",
    [API_WEEKDAY_WEDNESDAY] = "wednesday",
    [API_WEEKDAY_THURSDAY] = "thursday",
    [API_WEEKDAY_FRIDAY] = "friday",
    [API_WEEKDAY_SATURDAY] = "saturday",
    [API_WEEKDAY_SUNDAY] = "sunday",
};

static const ApiCodecEnum api_weekday_enum = {
    .names = api_weekday_names,
    .count = API_WEEKDAY_COUNT,
};

static const ApiCodecField api_train_start_fields[] = {
    {
        .name = "day",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiTrainStart, day),
        .rule.enumeration = &api_weekday_enum,
    },
    {
        .name = "time",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiTrainStart, time),
    },
};

const ApiCodecType api_train_start_codec = {
    .fields = api_train_start_fields,
    .field_count = sizeof(api_train_start_fields) / sizeof(api_train_start_fields[0]),
    .size = sizeof(ApiTrainStart),
};

static const ApiCodecField api_train_status_schedule_fields[] = {
    {
        .name = "enabled",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiTrainStatusSchedule, enabled),
    },
    {
        .name = "active",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiTrainStatusSchedule, active),
    },
    {
        .name = "starts",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainStatusSchedule, starts),
        .has_offset = offsetof(ApiTrainStatusSchedule, has_starts),
        .rule.type = &api_train_start_codec,
    },
    {
        .name = "stops",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainStatusSchedule, stops),
        .has_offset = offsetof(ApiTrainStatusSchedule, has_stops),
    },
};

const ApiCodecType api_train_status_schedule_codec = {
    .fields = api_train_status_schedule_fields,
    .field_count = sizeof(api_train_status_schedule_fields) / sizeof(api_train_status_schedule_fields[0]),
    .size = sizeof(ApiTrainStatusSchedule),
};

static const ApiCodecArray api_train_status_functions_array = {
    .min_items = 29,
    .max_items = 29,
};

static const ApiCodecArray api_train_status_timetable_array = {
    .min_items = 0,
    .max_items = 4,
    .counted = true,
    .count_offset = offsetof(ApiTrainStatus, timetable_count),
};

static const ApiCodecArray api_train_status_zones_array = {
    .min_items = 0,
    .max_items = 16,
    .counted = true,
    .count_offset = offsetof(ApiTrainStatus, zones_count),
};

static const ApiCodecField api_train_status_fields[] = {
    {
        .name = "state",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiTrainStatus, state),
        .rule.enumeration = &api_train_status_state_enum,
    },
    {
        .name = "mode",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiTrainStatus, mode),
        .rule.enumeration = &api_train_status_mode_enum,
    },
    {
        .name = "finishing",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiTrainStatus, finishing),
    },
    {
        .name = "direction",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiTrainStatus, direction),
        .rule.enumeration = &api_direction_enum,
    },
    {
        .name = "zone",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainStatus, zone),
        .has_offset = offsetof(ApiTrainStatus, has_zone),
    },
    {
        .name = "next_zone",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainStatus, next_zone),
        .has_offset = offsetof(ApiTrainStatus, has_next_zone),
    },
    {
        .name = "speed",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiTrainStatus, speed),
    },
    {
        .name = "functions",
        .kind = API_CODEC_BOOL,
        API_CODEC_ITEMS(ApiTrainStatus, functions),
        .array = &api_train_status_functions_array,
    },
    {
        .name = "timetable",
        .kind = API_CODEC_OBJECT,
        API_CODEC_ITEMS(ApiTrainStatus, timetable),
        .array = &api_train_status_timetable_array,
        .rule.type = &api_train_trip_codec,
    },
    {
        .name = "trips",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiTrainStatus, trips),
    },
    {
        .name = "problem",
        .kind = API_CODEC_ENUM,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainStatus, problem),
        .has_offset = offsetof(ApiTrainStatus, has_problem),
        .rule.enumeration = &api_train_status_problem_enum,
    },
    {
        .name = "zones",
        .kind = API_CODEC_OBJECT,
        API_CODEC_ITEMS(ApiTrainStatus, zones),
        .array = &api_train_status_zones_array,
        .rule.type = &api_train_zone_stats_codec,
    },
    {
        .name = "running_ms",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiTrainStatus, running_ms),
    },
    {
        .name = "message",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainStatus, message),
        .has_offset = offsetof(ApiTrainStatus, has_message),
    },
    {
        .name = "schedule",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiTrainStatus, schedule),
        .rule.type = &api_train_status_schedule_codec,
    },
    {
        .name = "time",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainStatus, time),
        .has_offset = offsetof(ApiTrainStatus, has_time),
    },
    {
        .name = "day",
        .kind = API_CODEC_ENUM,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainStatus, day),
        .has_offset = offsetof(ApiTrainStatus, has_day),
        .rule.enumeration = &api_weekday_enum,
    },
};

const ApiCodecType api_train_status_codec = {
    .fields = api_train_status_fields,
    .field_count = sizeof(api_train_status_fields) / sizeof(api_train_status_fields[0]),
    .size = sizeof(ApiTrainStatus),
};

static const ApiCodecField api_train_drive_fields[] = {
    {
        .name = "speed",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_OPTIONAL,
        API_CODEC_MEMBER(ApiTrainDrive, speed),
        .has_offset = offsetof(ApiTrainDrive, has_speed),
        .rule.range = &api_range_0_126,
    },
    {
        .name = "direction",
        .kind = API_CODEC_ENUM,
        .flags = API_CODEC_OPTIONAL,
        API_CODEC_MEMBER(ApiTrainDrive, direction),
        .has_offset = offsetof(ApiTrainDrive, has_direction),
        .rule.enumeration = &api_direction_enum,
    },
    {
        .name = "functions",
        .kind = API_CODEC_FLAGS,
        .flags = API_CODEC_OPTIONAL,
        API_CODEC_MEMBER(ApiTrainDrive, functions),
        .has_offset = offsetof(ApiTrainDrive, has_functions),
        .rule.range = &api_range_0_28,
    },
};

const ApiCodecType api_train_drive_codec = {
    .fields = api_train_drive_fields,
    .field_count = sizeof(api_train_drive_fields) / sizeof(api_train_drive_fields[0]),
    .size = sizeof(ApiTrainDrive),
};

const char *const api_train_learn_state_names[API_TRAIN_LEARN_STATE_COUNT] = {
    [API_TRAIN_LEARN_STATE_IDLE] = "idle",
    [API_TRAIN_LEARN_STATE_WARMING] = "warming",
    [API_TRAIN_LEARN_STATE_MEASURING] = "measuring",
    [API_TRAIN_LEARN_STATE_DONE] = "done",
    [API_TRAIN_LEARN_STATE_FAILED] = "failed",
};

static const ApiCodecEnum api_train_learn_state_enum = {
    .names = api_train_learn_state_names,
    .count = API_TRAIN_LEARN_STATE_COUNT,
};

const char *const api_train_learn_problem_names[API_TRAIN_LEARN_PROBLEM_COUNT] = {
    [API_TRAIN_LEARN_PROBLEM_TIMEOUT] = "timeout",
    [API_TRAIN_LEARN_PROBLEM_STOPPED] = "stopped",
    [API_TRAIN_LEARN_PROBLEM_TOO_MANY] = "too_many",
};

static const ApiCodecEnum api_train_learn_problem_enum = {
    .names = api_train_learn_problem_names,
    .count = API_TRAIN_LEARN_PROBLEM_COUNT,
};

static const ApiCodecField api_train_learn_section_fields[] = {
    {
        .name = "address",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiTrainLearnSection, address),
    },
    {
        .name = "entered_ms",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiTrainLearnSection, entered_ms),
    },
    {
        .name = "cleared_ms",
        .kind = API_CODEC_SIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainLearnSection, cleared_ms),
        .has_offset = offsetof(ApiTrainLearnSection, has_cleared_ms),
    },
};

const ApiCodecType api_train_learn_section_codec = {
    .fields = api_train_learn_section_fields,
    .field_count = sizeof(api_train_learn_section_fields) / sizeof(api_train_learn_section_fields[0]),
    .size = sizeof(ApiTrainLearnSection),
};

static const ApiCodecArray api_train_learn_sections_array = {
    .min_items = 0,
    .max_items = 32,
    .counted = true,
    .count_offset = offsetof(ApiTrainLearn, sections_count),
};

static const ApiCodecField api_train_learn_fields[] = {
    {
        .name = "state",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiTrainLearn, state),
        .rule.enumeration = &api_train_learn_state_enum,
    },
    {
        .name = "problem",
        .kind = API_CODEC_ENUM,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainLearn, problem),
        .has_offset = offsetof(ApiTrainLearn, has_problem),
        .rule.enumeration = &api_train_learn_problem_enum,
    },
    {
        .name = "seen",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiTrainLearn, seen),
    },
    {
        .name = "lap_ms",
        .kind = API_CODEC_SIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiTrainLearn, lap_ms),
        .has_offset = offsetof(ApiTrainLearn, has_lap_ms),
    },
    {
        .name = "sections",
        .kind = API_CODEC_OBJECT,
        API_CODEC_ITEMS(ApiTrainLearn, sections),
        .array = &api_train_learn_sections_array,
        .rule.type = &api_train_learn_section_codec,
    },
};

const ApiCodecType api_train_learn_codec = {
    .fields = api_train_learn_fields,
    .field_count = sizeof(api_train_learn_fields) / sizeof(api_train_learn_fields[0]),
    .size = sizeof(ApiTrainLearn),
};

static const ApiCodecText api_text_1 = {.min_length = 1};

static const ApiCodecField api_train_function_fields[] = {
    {
        .name = "number",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiTrainFunction, number),
        .rule.range = &api_range_0_28,
    },
    {
        .name = "label",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiTrainFunction, label),
        .rule.text = &api_text_1,
    },
    {
        .name = "momentary",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainFunction, momentary),
    },
    {
        .name = "lights",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainFunction, lights),
    },
};

const ApiTrainFunction api_train_function_default = {
    .momentary = false,
    .lights = false,
};

const ApiCodecType api_train_function_codec = {
    .fields = api_train_function_fields,
    .field_count = sizeof(api_train_function_fields) / sizeof(api_train_function_fields[0]),
    .size = sizeof(ApiTrainFunction),
    .defaults = &api_train_function_default,
};

static const ApiCodecArray api_train_loco_functions_array = {
    .min_items = 0,
    .max_items = 8,
    .counted = true,
    .count_offset = offsetof(ApiTrainLoco, functions_count),
};

static const ApiCodecField api_train_loco_fields[] = {
    {
        .name = "address",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainLoco, address),
        .rule.range = &api_range_0_9999,
    },
    {
        .name = "speed_limit",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainLoco, speed_limit),
        .rule.range = &api_range_0_126,
    },
    {
        .name = "functions",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_ITEMS(ApiTrainLoco, functions),
        .array = &api_train_loco_functions_array,
        .rule.type = &api_train_function_codec,
    },
};

const ApiTrainLoco api_train_loco_default = {
    .address = 2,
    .speed_limit = 80,
    .functions =
        {
            {
                .number = 0,
                .label = "Lights",
                .momentary = false,
                .lights = true,
            },
        },
    .functions_count = 1,
};

const ApiCodecType api_train_loco_codec = {
    .fields = api_train_loco_fields,
    .field_count = sizeof(api_train_loco_fields) / sizeof(api_train_loco_fields[0]),
    .size = sizeof(ApiTrainLoco),
    .defaults = &api_train_loco_default,
};

static const ApiCodecRange api_range_1_2048 = {.minimum = 1, .maximum = 2048};

static const ApiCodecRange api_range_0_600 = {.minimum = 0, .maximum = 600};

static const ApiCodecRange api_range_5_600 = {.minimum = 5, .maximum = 600};

static const ApiCodecField api_train_zone_fields[] = {
    {
        .name = "name",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiTrainZone, name),
        .rule.text = &api_text_1,
    },
    {
        .name = "sensor",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiTrainZone, sensor),
        .rule.range = &api_range_1_2048,
    },
    {
        .name = "station",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainZone, station),
    },
    {
        .name = "approach_speed",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainZone, approach_speed),
        .rule.range = &api_range_0_126,
    },
    {
        .name = "stop_delay_s",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainZone, stop_delay_s),
        .rule.range = &api_range_0_600,
    },
    {
        .name = "timeout_s",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainZone, timeout_s),
        .rule.range = &api_range_5_600,
    },
};

const ApiTrainZone api_train_zone_default = {
    .station = false,
    .approach_speed = 20,
    .stop_delay_s = 3,
    .timeout_s = 30,
};

const ApiCodecType api_train_zone_codec = {
    .fields = api_train_zone_fields,
    .field_count = sizeof(api_train_zone_fields) / sizeof(api_train_zone_fields[0]),
    .size = sizeof(ApiTrainZone),
    .defaults = &api_train_zone_default,
};

static const ApiCodecRange api_range_1_126 = {.minimum = 1, .maximum = 126};

static const ApiCodecRange api_range_0_3600 = {.minimum = 0, .maximum = 3600};

static const ApiCodecRange api_range_0_100 = {.minimum = 0, .maximum = 100};

static const ApiCodecRange api_range_1_3 = {.minimum = 1, .maximum = 3};

static const ApiCodecField api_train_timetable_fields[] = {
    {
        .name = "regular_speed",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainTimetable, regular_speed),
        .rule.range = &api_range_1_126,
    },
    {
        .name = "leisurely_speed",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainTimetable, leisurely_speed),
        .rule.range = &api_range_1_126,
    },
    {
        .name = "express_speed",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainTimetable, express_speed),
        .rule.range = &api_range_1_126,
    },
    {
        .name = "dwell_min_s",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainTimetable, dwell_min_s),
        .rule.range = &api_range_0_3600,
    },
    {
        .name = "dwell_max_s",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainTimetable, dwell_max_s),
        .rule.range = &api_range_0_3600,
    },
    {
        .name = "reverse_percent",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainTimetable, reverse_percent),
        .rule.range = &api_range_0_100,
    },
    {
        .name = "extra_laps_percent",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainTimetable, extra_laps_percent),
        .rule.range = &api_range_0_100,
    },
    {
        .name = "extra_laps_max",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainTimetable, extra_laps_max),
        .rule.range = &api_range_1_3,
    },
    {
        .name = "pace_percent",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainTimetable, pace_percent),
        .rule.range = &api_range_0_100,
    },
};

const ApiTrainTimetable api_train_timetable_default = {
    .regular_speed = 40,
    .leisurely_speed = 25,
    .express_speed = 60,
    .dwell_min_s = 15,
    .dwell_max_s = 45,
    .reverse_percent = 30,
    .extra_laps_percent = 25,
    .extra_laps_max = 2,
    .pace_percent = 50,
};

const ApiCodecType api_train_timetable_codec = {
    .fields = api_train_timetable_fields,
    .field_count = sizeof(api_train_timetable_fields) / sizeof(api_train_timetable_fields[0]),
    .size = sizeof(ApiTrainTimetable),
    .defaults = &api_train_timetable_default,
};

static const ApiCodecText api_text_5_clock_time = {.min_length = 5, .pattern = &api_codec_clock_time};

static const ApiCodecField api_train_day_fields[] = {
    {
        .name = "enabled",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainDay, enabled),
    },
    {
        .name = "start",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainDay, start),
        .rule.text = &api_text_5_clock_time,
    },
    {
        .name = "stop",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainDay, stop),
        .rule.text = &api_text_5_clock_time,
    },
};

const ApiTrainDay api_train_day_default = {
    .enabled = true,
    .start = "17:00",
    .stop = "21:00",
};

const ApiCodecType api_train_day_codec = {
    .fields = api_train_day_fields,
    .field_count = sizeof(api_train_day_fields) / sizeof(api_train_day_fields[0]),
    .size = sizeof(ApiTrainDay),
    .defaults = &api_train_day_default,
};

static const ApiCodecArray api_train_schedule_days_array = {
    .min_items = 7,
    .max_items = 7,
};

static const ApiCodecField api_train_schedule_fields[] = {
    {
        .name = "enabled",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainSchedule, enabled),
    },
    {
        .name = "days",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_ITEMS(ApiTrainSchedule, days),
        .array = &api_train_schedule_days_array,
        .rule.type = &api_train_day_codec,
    },
    {
        .name = "time_zone",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainSchedule, time_zone),
        .rule.text = &api_text_1,
    },
};

const ApiTrainSchedule api_train_schedule_default = {
    .enabled = false,
    .days =
        {
            {
                .enabled = true,
                .start = "17:00",
                .stop = "21:00",
            },
            {
                .enabled = true,
                .start = "17:00",
                .stop = "21:00",
            },
            {
                .enabled = true,
                .start = "17:00",
                .stop = "21:00",
            },
            {
                .enabled = true,
                .start = "17:00",
                .stop = "21:00",
            },
            {
                .enabled = true,
                .start = "17:00",
                .stop = "21:00",
            },
            {
                .enabled = true,
                .start = "17:00",
                .stop = "21:00",
            },
            {
                .enabled = true,
                .start = "17:00",
                .stop = "21:00",
            },
        },
    .time_zone = "UTC0",
};

const ApiCodecType api_train_schedule_codec = {
    .fields = api_train_schedule_fields,
    .field_count = sizeof(api_train_schedule_fields) / sizeof(api_train_schedule_fields[0]),
    .size = sizeof(ApiTrainSchedule),
    .defaults = &api_train_schedule_default,
};

static const ApiCodecArray api_train_config_zones_array = {
    .min_items = 1,
    .max_items = 16,
    .counted = true,
    .count_offset = offsetof(ApiTrainConfig, zones_count),
};

static const ApiCodecField api_train_config_fields[] = {
    {
        .name = "train",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainConfig, train),
        .rule.type = &api_train_loco_codec,
    },
    {
        .name = "zones",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_ITEMS(ApiTrainConfig, zones),
        .array = &api_train_config_zones_array,
        .rule.type = &api_train_zone_codec,
    },
    {
        .name = "timetable",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainConfig, timetable),
        .rule.type = &api_train_timetable_codec,
    },
    {
        .name = "schedule",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainConfig, schedule),
        .rule.type = &api_train_schedule_codec,
    },
};

const ApiTrainConfig api_train_config_default = {
    .train =
        {
            .address = 2,
            .speed_limit = 80,
            .functions =
                {
                    {
                        .number = 0,
                        .label = "Lights",
                        .momentary = false,
                        .lights = true,
                    },
                },
            .functions_count = 1,
        },
    .zones =
        {
            {
                .name = "Station 1",
                .sensor = 2,
                .station = true,
                .approach_speed = 20,
                .stop_delay_s = 3,
                .timeout_s = 30,
            },
            {
                .name = "Station 2",
                .sensor = 4,
                .station = true,
                .approach_speed = 20,
                .stop_delay_s = 3,
                .timeout_s = 30,
            },
        },
    .zones_count = 2,
    .timetable =
        {
            .regular_speed = 40,
            .leisurely_speed = 25,
            .express_speed = 60,
            .dwell_min_s = 15,
            .dwell_max_s = 45,
            .reverse_percent = 30,
            .extra_laps_percent = 25,
            .extra_laps_max = 2,
            .pace_percent = 50,
        },
    .schedule = {
        .enabled = false,
        .days =
            {
                {
                    .enabled = true,
                    .start = "17:00",
                    .stop = "21:00",
                },
                {
                    .enabled = true,
                    .start = "17:00",
                    .stop = "21:00",
                },
                {
                    .enabled = true,
                    .start = "17:00",
                    .stop = "21:00",
                },
                {
                    .enabled = true,
                    .start = "17:00",
                    .stop = "21:00",
                },
                {
                    .enabled = true,
                    .start = "17:00",
                    .stop = "21:00",
                },
                {
                    .enabled = true,
                    .start = "17:00",
                    .stop = "21:00",
                },
                {
                    .enabled = true,
                    .start = "17:00",
                    .stop = "21:00",
                },
            },
        .time_zone = "UTC0",
    },
};

const ApiCodecType api_train_config_codec = {
    .fields = api_train_config_fields,
    .field_count = sizeof(api_train_config_fields) / sizeof(api_train_config_fields[0]),
    .size = sizeof(ApiTrainConfig),
    .defaults = &api_train_config_default,
};

static const ApiCodecField api_train_settings_fields[] = {
    {
        .name = "saved",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiTrainSettings, saved),
    },
    {
        .name = "config",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrainSettings, config),
        .rule.type = &api_train_config_codec,
    },
};

const ApiCodecType api_train_settings_codec = {
    .fields = api_train_settings_fields,
    .field_count = sizeof(api_train_settings_fields) / sizeof(api_train_settings_fields[0]),
    .size = sizeof(ApiTrainSettings),
};

static const ApiCodecField api_lights_status_houses_item_fields[] = {
    {
        .name = "building",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiLightsStatusHousesItem, building),
    },
    {
        .name = "on",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiLightsStatusHousesItem, on),
    },
};

const ApiCodecType api_lights_status_houses_item_codec = {
    .fields = api_lights_status_houses_item_fields,
    .field_count = sizeof(api_lights_status_houses_item_fields) / sizeof(api_lights_status_houses_item_fields[0]),
    .size = sizeof(ApiLightsStatusHousesItem),
};

static const ApiCodecField api_lights_board_fields[] = {
    {
        .name = "version",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiLightsBoard, version),
    },
    {
        .name = "led_count",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiLightsBoard, led_count),
    },
    {
        .name = "segment_limit",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiLightsBoard, segment_limit),
    },
};

const ApiCodecType api_lights_board_codec = {
    .fields = api_lights_board_fields,
    .field_count = sizeof(api_lights_board_fields) / sizeof(api_lights_board_fields[0]),
    .size = sizeof(ApiLightsBoard),
};

const char *const api_lights_moment_names[API_LIGHTS_MOMENT_COUNT] = {
    [API_LIGHTS_MOMENT_DUSK] = "dusk",
    [API_LIGHTS_MOMENT_LIGHTS_OUT] = "lights_out",
    [API_LIGHTS_MOMENT_NIGHT_LIFE] = "night_life",
    [API_LIGHTS_MOMENT_HOUSE_PARTY] = "house_party",
};

static const ApiCodecEnum api_lights_moment_enum = {
    .names = api_lights_moment_names,
    .count = API_LIGHTS_MOMENT_COUNT,
};

static const ApiCodecField api_lights_sky_fields[] = {
    {
        .name = "moment",
        .kind = API_CODEC_ENUM,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiLightsSky, moment),
        .has_offset = offsetof(ApiLightsSky, has_moment),
        .rule.enumeration = &api_lights_moment_enum,
    },
    {
        .name = "sunset",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiLightsSky, sunset),
        .has_offset = offsetof(ApiLightsSky, has_sunset),
    },
    {
        .name = "dusk",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiLightsSky, dusk),
        .has_offset = offsetof(ApiLightsSky, has_dusk),
    },
    {
        .name = "cloud_cover",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiLightsSky, cloud_cover),
        .has_offset = offsetof(ApiLightsSky, has_cloud_cover),
    },
};

const ApiCodecType api_lights_sky_codec = {
    .fields = api_lights_sky_fields,
    .field_count = sizeof(api_lights_sky_fields) / sizeof(api_lights_sky_fields[0]),
    .size = sizeof(ApiLightsSky),
};

static const ApiCodecArray api_lights_status_houses_array = {
    .min_items = 0,
    .max_items = 32,
    .counted = true,
    .count_offset = offsetof(ApiLightsStatus, houses_count),
};

static const ApiCodecField api_lights_status_fields[] = {
    {
        .name = "connected",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiLightsStatus, connected),
    },
    {
        .name = "on",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiLightsStatus, on),
    },
    {
        .name = "houses",
        .kind = API_CODEC_OBJECT,
        API_CODEC_ITEMS(ApiLightsStatus, houses),
        .array = &api_lights_status_houses_array,
        .rule.type = &api_lights_status_houses_item_codec,
    },
    {
        .name = "board",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiLightsStatus, board),
        .has_offset = offsetof(ApiLightsStatus, has_board),
        .rule.type = &api_lights_board_codec,
    },
    {
        .name = "sky",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiLightsStatus, sky),
        .rule.type = &api_lights_sky_codec,
    },
};

const ApiCodecType api_lights_status_codec = {
    .fields = api_lights_status_fields,
    .field_count = sizeof(api_lights_status_fields) / sizeof(api_lights_status_fields[0]),
    .size = sizeof(ApiLightsStatus),
};

static const ApiCodecField api_lights_switch_fields[] = {
    {
        .name = "on",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiLightsSwitch, on),
    },
};

const ApiCodecType api_lights_switch_codec = {
    .fields = api_lights_switch_fields,
    .field_count = sizeof(api_lights_switch_fields) / sizeof(api_lights_switch_fields[0]),
    .size = sizeof(ApiLightsSwitch),
};

static const ApiCodecField api_lights_effect_fields[] = {
    {
        .name = "id",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiLightsEffect, id),
    },
    {
        .name = "name",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiLightsEffect, name),
    },
};

const ApiCodecType api_lights_effect_codec = {
    .fields = api_lights_effect_fields,
    .field_count = sizeof(api_lights_effect_fields) / sizeof(api_lights_effect_fields[0]),
    .size = sizeof(ApiLightsEffect),
};

bool api_lights_effect_list_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiLightsEffectList *const list = value;
    ApiLightsEffect item;
    bool first = true;
    api_codec_write_raw(writer, "[", 1);
    while (list->next && list->next(list->context, &item)) {
        if (!first) api_codec_write_raw(writer, ",", 1);
        first = false;
        api_codec_write(&api_lights_effect_codec, &item, writer, NULL);
    }
    api_codec_write_raw(writer, "]", 1);
    return !writer->failed;
}

static const ApiCodecField api_lights_controller_fields[] = {
    {
        .name = "name",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiLightsController, name),
    },
    {
        .name = "hostname",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiLightsController, hostname),
    },
    {
        .name = "ip",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiLightsController, ip),
    },
    {
        .name = "port",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiLightsController, port),
    },
};

const ApiCodecType api_lights_controller_codec = {
    .fields = api_lights_controller_fields,
    .field_count = sizeof(api_lights_controller_fields) / sizeof(api_lights_controller_fields[0]),
    .size = sizeof(ApiLightsController),
};

bool api_lights_controller_list_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiLightsControllerList *const list = value;
    ApiLightsController item;
    bool first = true;
    api_codec_write_raw(writer, "[", 1);
    while (list->next && list->next(list->context, &item)) {
        if (!first) api_codec_write_raw(writer, ",", 1);
        first = false;
        api_codec_write(&api_lights_controller_codec, &item, writer, NULL);
    }
    api_codec_write_raw(writer, "]", 1);
    return !writer->failed;
}

static const ApiCodecText api_text_0_device_address = {.min_length = 0, .pattern = &api_codec_device_address};

static const ApiCodecField api_lights_wled_fields[] = {
    {
        .name = "enabled",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsWled, enabled),
    },
    {
        .name = "address",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsWled, address),
        .rule.text = &api_text_0_device_address,
    },
};

const ApiLightsWled api_lights_wled_default = {
    .enabled = false,
    .address = "",
};

const ApiCodecType api_lights_wled_codec = {
    .fields = api_lights_wled_fields,
    .field_count = sizeof(api_lights_wled_fields) / sizeof(api_lights_wled_fields[0]),
    .size = sizeof(ApiLightsWled),
    .defaults = &api_lights_wled_default,
};

static const ApiCodecText api_text_0 = {.min_length = 0};

static const ApiCodecRange api_range_m9000_9000 = {.minimum = -9000, .maximum = 9000};

static const ApiCodecRange api_range_m18000_18000 = {.minimum = -18000, .maximum = 18000};

static const ApiCodecField api_lights_location_fields[] = {
    {
        .name = "name",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsLocation, name),
        .rule.text = &api_text_0,
    },
    {
        .name = "latitude",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiLightsLocation, latitude),
        .rule.range = &api_range_m9000_9000,
    },
    {
        .name = "longitude",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiLightsLocation, longitude),
        .rule.range = &api_range_m18000_18000,
    },
};

const ApiLightsLocation api_lights_location_default = {
    .name = "",
};

const ApiCodecType api_lights_location_codec = {
    .fields = api_lights_location_fields,
    .field_count = sizeof(api_lights_location_fields) / sizeof(api_lights_location_fields[0]),
    .size = sizeof(ApiLightsLocation),
    .defaults = &api_lights_location_default,
};

static const ApiCodecRange api_range_0_120 = {.minimum = 0, .maximum = 120};

static const ApiCodecRange api_range_1_600 = {.minimum = 1, .maximum = 600};

static const ApiCodecField api_lights_dusk_fields[] = {
    {
        .name = "enabled",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsDusk, enabled),
    },
    {
        .name = "before_sunset_min",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsDusk, before_sunset_min),
        .rule.range = &api_range_0_120,
    },
    {
        .name = "gap_s",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsDusk, gap_s),
        .rule.range = &api_range_1_600,
    },
    {
        .name = "weather",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsDusk, weather),
    },
};

const ApiLightsDusk api_lights_dusk_default = {
    .enabled = true,
    .before_sunset_min = 20,
    .gap_s = 30,
    .weather = false,
};

const ApiCodecType api_lights_dusk_codec = {
    .fields = api_lights_dusk_fields,
    .field_count = sizeof(api_lights_dusk_fields) / sizeof(api_lights_dusk_fields[0]),
    .size = sizeof(ApiLightsDusk),
    .defaults = &api_lights_dusk_default,
};

static const ApiCodecField api_lights_out_fields[] = {
    {
        .name = "enabled",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsOut, enabled),
    },
    {
        .name = "time",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsOut, time),
        .rule.text = &api_text_5_clock_time,
    },
    {
        .name = "gap_s",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsOut, gap_s),
        .rule.range = &api_range_1_600,
    },
};

const ApiLightsOut api_lights_out_default = {
    .enabled = true,
    .time = "23:00",
    .gap_s = 45,
};

const ApiCodecType api_lights_out_codec = {
    .fields = api_lights_out_fields,
    .field_count = sizeof(api_lights_out_fields) / sizeof(api_lights_out_fields[0]),
    .size = sizeof(ApiLightsOut),
    .defaults = &api_lights_out_default,
};

static const ApiCodecRange api_range_5_240 = {.minimum = 5, .maximum = 240};

static const ApiCodecRange api_range_1_30 = {.minimum = 1, .maximum = 30};

static const ApiCodecField api_lights_night_life_fields[] = {
    {
        .name = "enabled",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsNightLife, enabled),
    },
    {
        .name = "until",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsNightLife, until),
        .rule.text = &api_text_5_clock_time,
    },
    {
        .name = "every_min",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsNightLife, every_min),
        .rule.range = &api_range_5_240,
    },
    {
        .name = "stay_min",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsNightLife, stay_min),
        .rule.range = &api_range_1_30,
    },
};

const ApiLightsNightLife api_lights_night_life_default = {
    .enabled = true,
    .until = "06:30",
    .every_min = 30,
    .stay_min = 4,
};

const ApiCodecType api_lights_night_life_codec = {
    .fields = api_lights_night_life_fields,
    .field_count = sizeof(api_lights_night_life_fields) / sizeof(api_lights_night_life_fields[0]),
    .size = sizeof(ApiLightsNightLife),
    .defaults = &api_lights_night_life_default,
};

static const ApiCodecRange api_range_10_480 = {.minimum = 10, .maximum = 480};

static const ApiCodecField api_lights_house_party_fields[] = {
    {
        .name = "enabled",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsHouseParty, enabled),
    },
    {
        .name = "every_min",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsHouseParty, every_min),
        .rule.range = &api_range_10_480,
    },
    {
        .name = "party_min",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsHouseParty, party_min),
        .rule.range = &api_range_1_30,
    },
};

const ApiLightsHouseParty api_lights_house_party_default = {
    .enabled = false,
    .every_min = 90,
    .party_min = 3,
};

const ApiCodecType api_lights_house_party_codec = {
    .fields = api_lights_house_party_fields,
    .field_count = sizeof(api_lights_house_party_fields) / sizeof(api_lights_house_party_fields[0]),
    .size = sizeof(ApiLightsHouseParty),
    .defaults = &api_lights_house_party_default,
};

static const ApiCodecField api_lights_moments_fields[] = {
    {
        .name = "dusk",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsMoments, dusk),
        .rule.type = &api_lights_dusk_codec,
    },
    {
        .name = "lights_out",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsMoments, lights_out),
        .rule.type = &api_lights_out_codec,
    },
    {
        .name = "night_life",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsMoments, night_life),
        .rule.type = &api_lights_night_life_codec,
    },
    {
        .name = "house_party",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsMoments, house_party),
        .rule.type = &api_lights_house_party_codec,
    },
};

const ApiLightsMoments api_lights_moments_default = {
    .dusk =
        {
            .enabled = true,
            .before_sunset_min = 20,
            .gap_s = 30,
            .weather = false,
        },
    .lights_out =
        {
            .enabled = true,
            .time = "23:00",
            .gap_s = 45,
        },
    .night_life =
        {
            .enabled = true,
            .until = "06:30",
            .every_min = 30,
            .stay_min = 4,
        },
    .house_party = {
        .enabled = false,
        .every_min = 90,
        .party_min = 3,
    },
};

const ApiCodecType api_lights_moments_codec = {
    .fields = api_lights_moments_fields,
    .field_count = sizeof(api_lights_moments_fields) / sizeof(api_lights_moments_fields[0]),
    .size = sizeof(ApiLightsMoments),
    .defaults = &api_lights_moments_default,
};

static const ApiCodecField api_lights_config_fields[] = {
    {
        .name = "wled",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsConfig, wled),
        .rule.type = &api_lights_wled_codec,
    },
    {
        .name = "location",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_NULLABLE | API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsConfig, location),
        .has_offset = offsetof(ApiLightsConfig, has_location),
        .rule.type = &api_lights_location_codec,
    },
    {
        .name = "moments",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsConfig, moments),
        .rule.type = &api_lights_moments_codec,
    },
};

const ApiLightsConfig api_lights_config_default = {
    .wled =
        {
            .enabled = false,
            .address = "",
        },
    .moments = {
        .dusk =
            {
                .enabled = true,
                .before_sunset_min = 20,
                .gap_s = 30,
                .weather = false,
            },
        .lights_out =
            {
                .enabled = true,
                .time = "23:00",
                .gap_s = 45,
            },
        .night_life =
            {
                .enabled = true,
                .until = "06:30",
                .every_min = 30,
                .stay_min = 4,
            },
        .house_party = {
            .enabled = false,
            .every_min = 90,
            .party_min = 3,
        },
    },
};

const ApiCodecType api_lights_config_codec = {
    .fields = api_lights_config_fields,
    .field_count = sizeof(api_lights_config_fields) / sizeof(api_lights_config_fields[0]),
    .size = sizeof(ApiLightsConfig),
    .defaults = &api_lights_config_default,
};

static const ApiCodecField api_lights_settings_fields[] = {
    {
        .name = "saved",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiLightsSettings, saved),
    },
    {
        .name = "config",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsSettings, config),
        .rule.type = &api_lights_config_codec,
    },
};

const ApiCodecType api_lights_settings_codec = {
    .fields = api_lights_settings_fields,
    .field_count = sizeof(api_lights_settings_fields) / sizeof(api_lights_settings_fields[0]),
    .size = sizeof(ApiLightsSettings),
};

const char *const api_village_style_names[API_VILLAGE_STYLE_COUNT] = {
    [API_VILLAGE_STYLE_SHOP] = "shop",
    [API_VILLAGE_STYLE_TIMBERED] = "timbered",
    [API_VILLAGE_STYLE_TERRACE] = "terrace",
    [API_VILLAGE_STYLE_COTTAGE] = "cottage",
    [API_VILLAGE_STYLE_TOWNHOUSE] = "townhouse",
    [API_VILLAGE_STYLE_INN] = "inn",
    [API_VILLAGE_STYLE_CHURCH] = "church",
    [API_VILLAGE_STYLE_BAKERY] = "bakery",
    [API_VILLAGE_STYLE_TOYSHOP] = "toyshop",
    [API_VILLAGE_STYLE_TOWER] = "tower",
};

static const ApiCodecEnum api_village_style_enum = {
    .names = api_village_style_names,
    .count = API_VILLAGE_STYLE_COUNT,
};

static const ApiCodecRange api_range_0_255 = {.minimum = 0, .maximum = 255};

static const ApiCodecArray api_lights_look_color_array = {
    .min_items = 3,
    .max_items = 4,
    .counted = true,
    .count_offset = offsetof(ApiLightsLook, color_count),
};

static const ApiCodecRange api_range_1_255 = {.minimum = 1, .maximum = 255};

static const ApiCodecField api_lights_look_fields[] = {
    {
        .name = "color",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_ITEMS(ApiLightsLook, color),
        .array = &api_lights_look_color_array,
        .rule.range = &api_range_0_255,
    },
    {
        .name = "brightness",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsLook, brightness),
        .rule.range = &api_range_1_255,
    },
    {
        .name = "effect",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiLightsLook, effect),
        .rule.text = &api_text_1,
    },
};

const ApiLightsLook api_lights_look_default = {
    .color = {255, 146, 39, 0},
    .color_count = 4,
    .brightness = 192,
    .effect = "Candle Multi",
};

const ApiCodecType api_lights_look_codec = {
    .fields = api_lights_look_fields,
    .field_count = sizeof(api_lights_look_fields) / sizeof(api_lights_look_fields[0]),
    .size = sizeof(ApiLightsLook),
    .defaults = &api_lights_look_default,
};

static const ApiCodecField api_village_schedule_fields[] = {
    {
        .name = "on",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_NULLABLE | API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageSchedule, on),
        .has_offset = offsetof(ApiVillageSchedule, has_on),
        .rule.text = &api_text_5_clock_time,
    },
    {
        .name = "off",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_NULLABLE | API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageSchedule, off),
        .has_offset = offsetof(ApiVillageSchedule, has_off),
        .rule.text = &api_text_5_clock_time,
    },
};

const ApiVillageSchedule api_village_schedule_default = {0};

const ApiCodecType api_village_schedule_codec = {
    .fields = api_village_schedule_fields,
    .field_count = sizeof(api_village_schedule_fields) / sizeof(api_village_schedule_fields[0]),
    .size = sizeof(ApiVillageSchedule),
    .defaults = &api_village_schedule_default,
};

static const ApiCodecRange api_range_0_1499 = {.minimum = 0, .maximum = 1499};

static const ApiCodecRange api_range_1_32 = {.minimum = 1, .maximum = 32};

static const ApiCodecField api_village_lights_fields[] = {
    {
        .name = "first_led",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiVillageLights, first_led),
        .rule.range = &api_range_0_1499,
    },
    {
        .name = "led_count",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageLights, led_count),
        .rule.range = &api_range_1_32,
    },
    {
        .name = "look",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageLights, look),
        .rule.type = &api_lights_look_codec,
    },
    {
        .name = "schedule",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageLights, schedule),
        .rule.type = &api_village_schedule_codec,
    },
};

const ApiVillageLights api_village_lights_default = {
    .led_count = 7,
    .look = {
        .color = {255, 146, 39, 0},
        .color_count = 4,
        .brightness = 192,
        .effect = "Candle Multi",
    },
};

const ApiCodecType api_village_lights_codec = {
    .fields = api_village_lights_fields,
    .field_count = sizeof(api_village_lights_fields) / sizeof(api_village_lights_fields[0]),
    .size = sizeof(ApiVillageLights),
    .defaults = &api_village_lights_default,
};

static const ApiCodecRange api_range_1_65535 = {.minimum = 1, .maximum = 65535};

static const ApiCodecRange api_range_0_800 = {.minimum = 0, .maximum = 800};

static const ApiCodecRange api_range_0_340 = {.minimum = 0, .maximum = 340};

static const ApiCodecField api_village_building_fields[] = {
    {
        .name = "id",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiVillageBuilding, id),
        .rule.range = &api_range_1_65535,
    },
    {
        .name = "style",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiVillageBuilding, style),
        .rule.enumeration = &api_village_style_enum,
    },
    {
        .name = "x",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiVillageBuilding, x),
        .rule.range = &api_range_0_800,
    },
    {
        .name = "y",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiVillageBuilding, y),
        .rule.range = &api_range_0_340,
    },
    {
        .name = "name",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageBuilding, name),
        .rule.text = &api_text_0,
    },
    {
        .name = "mirror",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageBuilding, mirror),
    },
    {
        .name = "lights",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_NULLABLE | API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageBuilding, lights),
        .has_offset = offsetof(ApiVillageBuilding, has_lights),
        .rule.type = &api_village_lights_codec,
    },
};

const ApiVillageBuilding api_village_building_default = {
    .name = "",
    .mirror = false,
};

const ApiCodecType api_village_building_codec = {
    .fields = api_village_building_fields,
    .field_count = sizeof(api_village_building_fields) / sizeof(api_village_building_fields[0]),
    .size = sizeof(ApiVillageBuilding),
    .defaults = &api_village_building_default,
};

const char *const api_track_piece_kind_names[API_TRACK_PIECE_KIND_COUNT] = {
    [API_TRACK_PIECE_KIND_STRAIGHT] = "straight",
    [API_TRACK_PIECE_KIND_CURVE] = "curve",
    [API_TRACK_PIECE_KIND_FLEX] = "flex",
};

static const ApiCodecEnum api_track_piece_kind_enum = {
    .names = api_track_piece_kind_names,
    .count = API_TRACK_PIECE_KIND_COUNT,
};

static const ApiCodecRange api_range_0_359 = {.minimum = 0, .maximum = 359};

static const ApiCodecRange api_range_0_2000 = {.minimum = 0, .maximum = 2000};

static const ApiCodecRange api_range_m360_360 = {.minimum = -360, .maximum = 360};

static const ApiCodecField api_track_piece_fields[] = {
    {
        .name = "kind",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiTrackPiece, kind),
        .rule.enumeration = &api_track_piece_kind_enum,
    },
    {
        .name = "x",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, x),
        .rule.range = &api_range_0_800,
    },
    {
        .name = "y",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, y),
        .rule.range = &api_range_0_340,
    },
    {
        .name = "heading",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, heading),
        .rule.range = &api_range_0_359,
    },
    {
        .name = "length",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, length),
        .rule.range = &api_range_0_2000,
    },
    {
        .name = "radius",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, radius),
        .rule.range = &api_range_0_2000,
    },
    {
        .name = "turn",
        .kind = API_CODEC_SIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, turn),
        .rule.range = &api_range_m360_360,
    },
    {
        .name = "end_x",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, end_x),
        .rule.range = &api_range_0_800,
    },
    {
        .name = "end_y",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, end_y),
        .rule.range = &api_range_0_340,
    },
    {
        .name = "end_heading",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, end_heading),
        .rule.range = &api_range_0_359,
    },
    {
        .name = "start_handle",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, start_handle),
        .rule.range = &api_range_0_800,
    },
    {
        .name = "end_handle",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTrackPiece, end_handle),
        .rule.range = &api_range_0_800,
    },
};

const ApiTrackPiece api_track_piece_default = {
    .x = 0,
    .y = 0,
    .heading = 0,
    .length = 0,
    .radius = 0,
    .turn = 0,
    .end_x = 0,
    .end_y = 0,
    .end_heading = 0,
    .start_handle = 0,
    .end_handle = 0,
};

const ApiCodecType api_track_piece_codec = {
    .fields = api_track_piece_fields,
    .field_count = sizeof(api_track_piece_fields) / sizeof(api_track_piece_fields[0]),
    .size = sizeof(ApiTrackPiece),
    .defaults = &api_track_piece_default,
};

static const ApiCodecField api_track_zone_fields[] = {
    {
        .name = "sensor",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiTrackZone, sensor),
        .rule.range = &api_range_1_2048,
    },
    {
        .name = "start",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiTrackZone, start),
        .rule.range = &api_range_0_9999,
    },
};

const ApiCodecType api_track_zone_codec = {
    .fields = api_track_zone_fields,
    .field_count = sizeof(api_track_zone_fields) / sizeof(api_track_zone_fields[0]),
    .size = sizeof(ApiTrackZone),
};

static const ApiCodecArray api_village_track_pieces_array = {
    .min_items = 0,
    .max_items = 64,
    .counted = true,
    .count_offset = offsetof(ApiVillageTrack, pieces_count),
};

static const ApiCodecArray api_village_track_zones_array = {
    .min_items = 0,
    .max_items = 16,
    .counted = true,
    .count_offset = offsetof(ApiVillageTrack, zones_count),
};

static const ApiCodecField api_village_track_fields[] = {
    {
        .name = "pieces",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_ITEMS(ApiVillageTrack, pieces),
        .array = &api_village_track_pieces_array,
        .rule.type = &api_track_piece_codec,
    },
    {
        .name = "zones",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_ITEMS(ApiVillageTrack, zones),
        .array = &api_village_track_zones_array,
        .rule.type = &api_track_zone_codec,
    },
};

const ApiVillageTrack api_village_track_default = {
    .pieces =
        {
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 378,
                .y = 170,
                .heading = 0,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 430,
                .end_y = 170,
                .end_heading = 0,
                .start_handle = 19,
                .end_handle = 14,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 430,
                .y = 170,
                .heading = 0,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 556,
                .end_y = 228,
                .end_heading = 49,
                .start_handle = 76,
                .end_handle = 83,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 556,
                .y = 228,
                .heading = 49,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 636,
                .end_y = 304,
                .end_heading = 22,
                .start_handle = 32,
                .end_handle = 43,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 636,
                .y = 304,
                .heading = 22,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 706,
                .end_y = 308,
                .end_heading = 340,
                .start_handle = 18,
                .end_handle = 25,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 706,
                .y = 308,
                .heading = 340,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 728,
                .end_y = 130,
                .end_heading = 234,
                .start_handle = 76,
                .end_handle = 49,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 728,
                .y = 130,
                .heading = 234,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 610,
                .end_y = 92,
                .end_heading = 180,
                .start_handle = 55,
                .end_handle = 44,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 610,
                .y = 92,
                .heading = 180,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 500,
                .end_y = 92,
                .end_heading = 180,
                .start_handle = 37,
                .end_handle = 33,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 500,
                .y = 92,
                .heading = 180,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 300,
                .end_y = 92,
                .end_heading = 180,
                .start_handle = 70,
                .end_handle = 66,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 300,
                .y = 92,
                .heading = 180,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 200,
                .end_y = 92,
                .end_heading = 180,
                .start_handle = 32,
                .end_handle = 32,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 200,
                .y = 92,
                .heading = 180,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 96,
                .end_y = 103,
                .end_heading = 156,
                .start_handle = 31,
                .end_handle = 37,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 96,
                .y = 103,
                .heading = 156,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 98,
                .end_y = 234,
                .end_heading = 8,
                .start_handle = 78,
                .end_handle = 79,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 98,
                .y = 234,
                .heading = 8,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 197,
                .end_y = 194,
                .end_heading = 326,
                .start_handle = 54,
                .end_handle = 18,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 197,
                .y = 194,
                .heading = 326,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 320,
                .end_y = 170,
                .end_heading = 0,
                .start_handle = 56,
                .end_handle = 63,
            },
            {
                .kind = API_TRACK_PIECE_KIND_FLEX,
                .x = 320,
                .y = 170,
                .heading = 0,
                .length = 0,
                .radius = 0,
                .turn = 0,
                .end_x = 378,
                .end_y = 170,
                .end_heading = 0,
                .start_handle = 17,
                .end_handle = 20,
            },
        },
    .pieces_count = 14,
    .zones_count = 0,
};

const ApiCodecType api_village_track_codec = {
    .fields = api_village_track_fields,
    .field_count = sizeof(api_village_track_fields) / sizeof(api_village_track_fields[0]),
    .size = sizeof(ApiVillageTrack),
    .defaults = &api_village_track_default,
};

const char *const api_village_scenery_kind_names[API_VILLAGE_SCENERY_KIND_COUNT] = {
    [API_VILLAGE_SCENERY_KIND_TREE] = "tree",
    [API_VILLAGE_SCENERY_KIND_LAMP] = "lamp",
    [API_VILLAGE_SCENERY_KIND_CARRIAGE] = "carriage",
    [API_VILLAGE_SCENERY_KIND_CHRISTMAS_TREE] = "christmasTree",
    [API_VILLAGE_SCENERY_KIND_CAROLERS] = "carolers",
};

static const ApiCodecEnum api_village_scenery_kind_enum = {
    .names = api_village_scenery_kind_names,
    .count = API_VILLAGE_SCENERY_KIND_COUNT,
};

static const ApiCodecRange api_range_50_150 = {.minimum = 50, .maximum = 150};

static const ApiCodecRange api_range_0_11 = {.minimum = 0, .maximum = 11};

static const ApiCodecField api_village_scenery_fields[] = {
    {
        .name = "kind",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiVillageScenery, kind),
        .rule.enumeration = &api_village_scenery_kind_enum,
    },
    {
        .name = "x",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiVillageScenery, x),
        .rule.range = &api_range_0_800,
    },
    {
        .name = "y",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiVillageScenery, y),
        .rule.range = &api_range_0_340,
    },
    {
        .name = "size",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageScenery, size),
        .rule.range = &api_range_50_150,
    },
    {
        .name = "tint",
        .kind = API_CODEC_UNSIGNED,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageScenery, tint),
        .rule.range = &api_range_0_11,
    },
    {
        .name = "mirror",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageScenery, mirror),
    },
};

const ApiVillageScenery api_village_scenery_default = {
    .size = 100,
    .tint = 0,
    .mirror = false,
};

const ApiCodecType api_village_scenery_codec = {
    .fields = api_village_scenery_fields,
    .field_count = sizeof(api_village_scenery_fields) / sizeof(api_village_scenery_fields[0]),
    .size = sizeof(ApiVillageScenery),
    .defaults = &api_village_scenery_default,
};

static const ApiCodecArray api_village_config_buildings_array = {
    .min_items = 0,
    .max_items = 64,
    .counted = true,
    .count_offset = offsetof(ApiVillageConfig, buildings_count),
};

static const ApiCodecArray api_village_config_scenery_array = {
    .min_items = 0,
    .max_items = 160,
    .counted = true,
    .count_offset = offsetof(ApiVillageConfig, scenery_count),
};

static const ApiCodecField api_village_config_fields[] = {
    {
        .name = "buildings",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_ITEMS(ApiVillageConfig, buildings),
        .array = &api_village_config_buildings_array,
        .rule.type = &api_village_building_codec,
    },
    {
        .name = "track",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageConfig, track),
        .rule.type = &api_village_track_codec,
    },
    {
        .name = "scenery",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_ITEMS(ApiVillageConfig, scenery),
        .array = &api_village_config_scenery_array,
        .rule.type = &api_village_scenery_codec,
    },
    {
        .name = "scenery_saved",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageConfig, scenery_saved),
    },
};

const ApiVillageConfig api_village_config_default = {
    .buildings_count = 0,
    .track =
        {
            .pieces =
                {
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 378,
                        .y = 170,
                        .heading = 0,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 430,
                        .end_y = 170,
                        .end_heading = 0,
                        .start_handle = 19,
                        .end_handle = 14,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 430,
                        .y = 170,
                        .heading = 0,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 556,
                        .end_y = 228,
                        .end_heading = 49,
                        .start_handle = 76,
                        .end_handle = 83,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 556,
                        .y = 228,
                        .heading = 49,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 636,
                        .end_y = 304,
                        .end_heading = 22,
                        .start_handle = 32,
                        .end_handle = 43,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 636,
                        .y = 304,
                        .heading = 22,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 706,
                        .end_y = 308,
                        .end_heading = 340,
                        .start_handle = 18,
                        .end_handle = 25,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 706,
                        .y = 308,
                        .heading = 340,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 728,
                        .end_y = 130,
                        .end_heading = 234,
                        .start_handle = 76,
                        .end_handle = 49,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 728,
                        .y = 130,
                        .heading = 234,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 610,
                        .end_y = 92,
                        .end_heading = 180,
                        .start_handle = 55,
                        .end_handle = 44,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 610,
                        .y = 92,
                        .heading = 180,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 500,
                        .end_y = 92,
                        .end_heading = 180,
                        .start_handle = 37,
                        .end_handle = 33,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 500,
                        .y = 92,
                        .heading = 180,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 300,
                        .end_y = 92,
                        .end_heading = 180,
                        .start_handle = 70,
                        .end_handle = 66,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 300,
                        .y = 92,
                        .heading = 180,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 200,
                        .end_y = 92,
                        .end_heading = 180,
                        .start_handle = 32,
                        .end_handle = 32,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 200,
                        .y = 92,
                        .heading = 180,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 96,
                        .end_y = 103,
                        .end_heading = 156,
                        .start_handle = 31,
                        .end_handle = 37,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 96,
                        .y = 103,
                        .heading = 156,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 98,
                        .end_y = 234,
                        .end_heading = 8,
                        .start_handle = 78,
                        .end_handle = 79,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 98,
                        .y = 234,
                        .heading = 8,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 197,
                        .end_y = 194,
                        .end_heading = 326,
                        .start_handle = 54,
                        .end_handle = 18,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 197,
                        .y = 194,
                        .heading = 326,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 320,
                        .end_y = 170,
                        .end_heading = 0,
                        .start_handle = 56,
                        .end_handle = 63,
                    },
                    {
                        .kind = API_TRACK_PIECE_KIND_FLEX,
                        .x = 320,
                        .y = 170,
                        .heading = 0,
                        .length = 0,
                        .radius = 0,
                        .turn = 0,
                        .end_x = 378,
                        .end_y = 170,
                        .end_heading = 0,
                        .start_handle = 17,
                        .end_handle = 20,
                    },
                },
            .pieces_count = 14,
            .zones_count = 0,
        },
    .scenery_count = 0,
    .scenery_saved = false,
};

const ApiCodecType api_village_config_codec = {
    .fields = api_village_config_fields,
    .field_count = sizeof(api_village_config_fields) / sizeof(api_village_config_fields[0]),
    .size = sizeof(ApiVillageConfig),
    .defaults = &api_village_config_default,
};

static const ApiCodecField api_village_settings_fields[] = {
    {
        .name = "saved",
        .kind = API_CODEC_BOOL,
        API_CODEC_MEMBER(ApiVillageSettings, saved),
    },
    {
        .name = "config",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiVillageSettings, config),
        .rule.type = &api_village_config_codec,
    },
};

const ApiCodecType api_village_settings_codec = {
    .fields = api_village_settings_fields,
    .field_count = sizeof(api_village_settings_fields) / sizeof(api_village_settings_fields[0]),
    .size = sizeof(ApiVillageSettings),
};

static const ApiCodecField api_packet_fields[] = {
    {
        .name = "ts",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiPacket, ts),
    },
    {
        .name = "opcode",
        .kind = API_CODEC_UNSIGNED,
        API_CODEC_MEMBER(ApiPacket, opcode),
    },
    {
        .name = "name",
        .kind = API_CODEC_TEXT_POINTER,
        API_CODEC_MEMBER(ApiPacket, name),
    },
    {
        .name = "bytes",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiPacket, bytes),
    },
    {
        .name = "fields",
        .kind = API_CODEC_JSON,
        API_CODEC_MEMBER(ApiPacket, fields),
    },
};

const ApiCodecType api_packet_codec = {
    .fields = api_packet_fields,
    .field_count = sizeof(api_packet_fields) / sizeof(api_packet_fields[0]),
    .size = sizeof(ApiPacket),
};

bool api_packet_list_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiPacketList *const list = value;
    ApiPacket item;
    bool first = true;
    api_codec_write_raw(writer, "[", 1);
    while (list->next && list->next(list->context, &item)) {
        if (!first) api_codec_write_raw(writer, ",", 1);
        first = false;
        api_codec_write(&api_packet_codec, &item, writer, NULL);
    }
    api_codec_write_raw(writer, "]", 1);
    return !writer->failed;
}

static const ApiCodecField api_snapshot_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "snapshot",
    },
    {
        .name = "ts",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiSnapshot, ts),
    },
    {
        .name = "status",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiSnapshot, status),
        .rule.type = &api_status_codec,
    },
    {
        .name = "power",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiSnapshot, power),
        .rule.type = &api_power_codec,
    },
    {
        .name = "slots",
        .kind = API_CODEC_CUSTOM,
        API_CODEC_MEMBER(ApiSnapshot, slots),
        .rule.write = api_slot_list_write,
    },
    {
        .name = "switches",
        .kind = API_CODEC_CUSTOM,
        API_CODEC_MEMBER(ApiSnapshot, switches),
        .rule.write = api_switch_list_write,
    },
    {
        .name = "sensors",
        .kind = API_CODEC_CUSTOM,
        API_CODEC_MEMBER(ApiSnapshot, sensors),
        .rule.write = api_sensor_list_write,
    },
    {
        .name = "throttles",
        .kind = API_CODEC_CUSTOM,
        API_CODEC_MEMBER(ApiSnapshot, throttles),
        .rule.write = api_throttle_list_write,
    },
    {
        .name = "train",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiSnapshot, train),
        .rule.type = &api_train_status_codec,
    },
    {
        .name = "lights",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiSnapshot, lights),
        .rule.type = &api_lights_status_codec,
    },
    {
        .name = "packets",
        .kind = API_CODEC_CUSTOM,
        API_CODEC_MEMBER(ApiSnapshot, packets),
        .rule.write = api_packet_list_write,
    },
};

const ApiCodecType api_snapshot_codec = {
    .fields = api_snapshot_fields,
    .field_count = sizeof(api_snapshot_fields) / sizeof(api_snapshot_fields[0]),
    .size = sizeof(ApiSnapshot),
};

static const ApiCodecField api_packet_event_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "packet",
    },
    {
        .name = "packet",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiPacketEvent, packet),
        .rule.type = &api_packet_codec,
    },
};

const ApiCodecType api_packet_event_codec = {
    .fields = api_packet_event_fields,
    .field_count = sizeof(api_packet_event_fields) / sizeof(api_packet_event_fields[0]),
    .size = sizeof(ApiPacketEvent),
};

const char *const api_transmit_event_result_names[API_TRANSMIT_EVENT_RESULT_COUNT] = {
    [API_TRANSMIT_EVENT_RESULT_OK] = "ok",
    [API_TRANSMIT_EVENT_RESULT_BUS_BUSY] = "bus_busy",
    [API_TRANSMIT_EVENT_RESULT_NO_ECHO] = "no_echo",
    [API_TRANSMIT_EVENT_RESULT_DISCONNECTED] = "disconnected",
    [API_TRANSMIT_EVENT_RESULT_CANCELLED] = "cancelled",
};

static const ApiCodecEnum api_transmit_event_result_enum = {
    .names = api_transmit_event_result_names,
    .count = API_TRANSMIT_EVENT_RESULT_COUNT,
};

static const ApiCodecField api_transmit_event_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "transmit",
    },
    {
        .name = "ts",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiTransmitEvent, ts),
    },
    {
        .name = "result",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiTransmitEvent, result),
        .rule.enumeration = &api_transmit_event_result_enum,
    },
    {
        .name = "packet",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiTransmitEvent, packet),
        .rule.type = &api_packet_codec,
    },
};

const ApiCodecType api_transmit_event_codec = {
    .fields = api_transmit_event_fields,
    .field_count = sizeof(api_transmit_event_fields) / sizeof(api_transmit_event_fields[0]),
    .size = sizeof(ApiTransmitEvent),
};

static const ApiCodecField api_power_event_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "power",
    },
    {
        .name = "power",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiPowerEvent, power),
        .rule.type = &api_power_codec,
    },
};

const ApiCodecType api_power_event_codec = {
    .fields = api_power_event_fields,
    .field_count = sizeof(api_power_event_fields) / sizeof(api_power_event_fields[0]),
    .size = sizeof(ApiPowerEvent),
};

static const ApiCodecField api_slot_event_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "slot",
    },
    {
        .name = "slot",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiSlotEvent, slot),
        .rule.type = &api_slot_codec,
    },
};

const ApiCodecType api_slot_event_codec = {
    .fields = api_slot_event_fields,
    .field_count = sizeof(api_slot_event_fields) / sizeof(api_slot_event_fields[0]),
    .size = sizeof(ApiSlotEvent),
};

static const ApiCodecField api_switch_event_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "switch",
    },
    {
        .name = "switch",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiSwitchEvent, switch_),
        .rule.type = &api_switch_codec,
    },
};

const ApiCodecType api_switch_event_codec = {
    .fields = api_switch_event_fields,
    .field_count = sizeof(api_switch_event_fields) / sizeof(api_switch_event_fields[0]),
    .size = sizeof(ApiSwitchEvent),
};

static const ApiCodecField api_sensor_event_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "sensor",
    },
    {
        .name = "sensor",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiSensorEvent, sensor),
        .rule.type = &api_sensor_codec,
    },
};

const ApiCodecType api_sensor_event_codec = {
    .fields = api_sensor_event_fields,
    .field_count = sizeof(api_sensor_event_fields) / sizeof(api_sensor_event_fields[0]),
    .size = sizeof(ApiSensorEvent),
};

static const ApiCodecField api_throttle_event_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "throttle",
    },
    {
        .name = "throttle",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiThrottleEvent, throttle),
        .rule.type = &api_throttle_codec,
    },
};

const ApiCodecType api_throttle_event_codec = {
    .fields = api_throttle_event_fields,
    .field_count = sizeof(api_throttle_event_fields) / sizeof(api_throttle_event_fields[0]),
    .size = sizeof(ApiThrottleEvent),
};

static const ApiCodecField api_train_event_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "train",
    },
    {
        .name = "train",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiTrainEvent, train),
        .rule.type = &api_train_status_codec,
    },
};

const ApiCodecType api_train_event_codec = {
    .fields = api_train_event_fields,
    .field_count = sizeof(api_train_event_fields) / sizeof(api_train_event_fields[0]),
    .size = sizeof(ApiTrainEvent),
};

static const ApiCodecField api_lights_event_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "lights",
    },
    {
        .name = "lights",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiLightsEvent, lights),
        .rule.type = &api_lights_status_codec,
    },
};

const ApiCodecType api_lights_event_codec = {
    .fields = api_lights_event_fields,
    .field_count = sizeof(api_lights_event_fields) / sizeof(api_lights_event_fields[0]),
    .size = sizeof(ApiLightsEvent),
};

static const ApiCodecField api_status_event_fields[] = {
    {
        .name = "type",
        .kind = API_CODEC_LITERAL,
        .rule.literal = "status",
    },
    {
        .name = "status",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiStatusEvent, status),
        .rule.type = &api_status_codec,
    },
};

const ApiCodecType api_status_event_codec = {
    .fields = api_status_event_fields,
    .field_count = sizeof(api_status_event_fields) / sizeof(api_status_event_fields[0]),
    .size = sizeof(ApiStatusEvent),
};

bool api_message_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiMessage *const union_value = value;
    switch (union_value->type) {
    case API_MESSAGE_SNAPSHOT:
        return api_codec_write(&api_snapshot_codec, &union_value->as.snapshot, writer, NULL);
    case API_MESSAGE_PACKET:
        return api_codec_write(&api_packet_event_codec, &union_value->as.packet, writer, NULL);
    case API_MESSAGE_TRANSMIT:
        return api_codec_write(&api_transmit_event_codec, &union_value->as.transmit, writer, NULL);
    case API_MESSAGE_POWER:
        return api_codec_write(&api_power_event_codec, &union_value->as.power, writer, NULL);
    case API_MESSAGE_SLOT:
        return api_codec_write(&api_slot_event_codec, &union_value->as.slot, writer, NULL);
    case API_MESSAGE_SWITCH:
        return api_codec_write(&api_switch_event_codec, &union_value->as.switch_, writer, NULL);
    case API_MESSAGE_SENSOR:
        return api_codec_write(&api_sensor_event_codec, &union_value->as.sensor, writer, NULL);
    case API_MESSAGE_THROTTLE:
        return api_codec_write(&api_throttle_event_codec, &union_value->as.throttle, writer, NULL);
    case API_MESSAGE_TRAIN:
        return api_codec_write(&api_train_event_codec, &union_value->as.train, writer, NULL);
    case API_MESSAGE_LIGHTS:
        return api_codec_write(&api_lights_event_codec, &union_value->as.lights, writer, NULL);
    case API_MESSAGE_STATUS:
        return api_codec_write(&api_status_event_codec, &union_value->as.status, writer, NULL);
    default:
        api_codec_write_text(writer, "null");
        return !writer->failed;
    }
}

static const ApiCodecField api_network_settings_fields[] = {
    {
        .name = "ssid",
        .kind = API_CODEC_TEXT_POINTER,
        API_CODEC_MEMBER(ApiNetworkSettings, ssid),
    },
    {
        .name = "hostname",
        .kind = API_CODEC_TEXT_POINTER,
        API_CODEC_MEMBER(ApiNetworkSettings, hostname),
    },
};

const ApiCodecType api_network_settings_codec = {
    .fields = api_network_settings_fields,
    .field_count = sizeof(api_network_settings_fields) / sizeof(api_network_settings_fields[0]),
    .size = sizeof(ApiNetworkSettings),
};

static const ApiCodecText api_text_0_hostname = {.min_length = 0, .pattern = &api_codec_hostname};

static const ApiCodecField api_set_network_body_fields[] = {
    {
        .name = "ssid",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiSetNetworkBody, ssid),
        .rule.text = &api_text_1,
    },
    {
        .name = "password",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_OPTIONAL,
        API_CODEC_MEMBER(ApiSetNetworkBody, password),
        .has_offset = offsetof(ApiSetNetworkBody, has_password),
        .rule.text = &api_text_0,
    },
    {
        .name = "hostname",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_OPTIONAL,
        API_CODEC_MEMBER(ApiSetNetworkBody, hostname),
        .has_offset = offsetof(ApiSetNetworkBody, has_hostname),
        .rule.text = &api_text_0_hostname,
    },
};

const ApiCodecType api_set_network_body_codec = {
    .fields = api_set_network_body_fields,
    .field_count = sizeof(api_set_network_body_fields) / sizeof(api_set_network_body_fields[0]),
    .size = sizeof(ApiSetNetworkBody),
};

static const ApiCodecText api_text_1_server_name = {.min_length = 1, .pattern = &api_codec_server_name};

static const ApiCodecField api_time_settings_fields[] = {
    {
        .name = "network",
        .kind = API_CODEC_BOOL,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTimeSettings, network),
    },
    {
        .name = "server",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiTimeSettings, server),
        .rule.text = &api_text_1_server_name,
    },
};

const ApiTimeSettings api_time_settings_default = {
    .network = true,
    .server = "pool.ntp.org",
};

const ApiCodecType api_time_settings_codec = {
    .fields = api_time_settings_fields,
    .field_count = sizeof(api_time_settings_fields) / sizeof(api_time_settings_fields[0]),
    .size = sizeof(ApiTimeSettings),
    .defaults = &api_time_settings_default,
};

static const ApiCodecField api_gateway_clock_fields[] = {
    {
        .name = "time",
        .kind = API_CODEC_TEXT,
        .flags = API_CODEC_NULLABLE,
        API_CODEC_MEMBER(ApiGatewayClock, time),
        .has_offset = offsetof(ApiGatewayClock, has_time),
    },
    {
        .name = "source",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiGatewayClock, source),
        .rule.enumeration = &api_clock_source_enum,
    },
    {
        .name = "settings",
        .kind = API_CODEC_OBJECT,
        .flags = API_CODEC_DEFAULTED,
        API_CODEC_MEMBER(ApiGatewayClock, settings),
        .rule.type = &api_time_settings_codec,
    },
};

const ApiCodecType api_gateway_clock_codec = {
    .fields = api_gateway_clock_fields,
    .field_count = sizeof(api_gateway_clock_fields) / sizeof(api_gateway_clock_fields[0]),
    .size = sizeof(ApiGatewayClock),
};

static const ApiCodecRange api_range_1704067200000_max = {.minimum = 1704067200000, .maximum = INT64_MAX};

static const ApiCodecField api_clock_set_fields[] = {
    {
        .name = "unix_ms",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiClockSet, unix_ms),
        .rule.range = &api_range_1704067200000_max,
    },
};

const ApiCodecType api_clock_set_codec = {
    .fields = api_clock_set_fields,
    .field_count = sizeof(api_clock_set_fields) / sizeof(api_clock_set_fields[0]),
    .size = sizeof(ApiClockSet),
};

static const ApiCodecField api_install_firmware_response_fields[] = {
    {
        .name = "bytes",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiInstallFirmwareResponse, bytes),
    },
    {
        .name = "partition",
        .kind = API_CODEC_TEXT_POINTER,
        API_CODEC_MEMBER(ApiInstallFirmwareResponse, partition),
    },
};

const ApiCodecType api_install_firmware_response_codec = {
    .fields = api_install_firmware_response_fields,
    .field_count = sizeof(api_install_firmware_response_fields) / sizeof(api_install_firmware_response_fields[0]),
    .size = sizeof(ApiInstallFirmwareResponse),
};

const char *const api_heap_region_name_names[API_HEAP_REGION_NAME_COUNT] = {
    [API_HEAP_REGION_NAME_INTERNAL] = "internal",
    [API_HEAP_REGION_NAME_DMA] = "dma",
    [API_HEAP_REGION_NAME_EXEC] = "exec",
};

static const ApiCodecEnum api_heap_region_name_enum = {
    .names = api_heap_region_name_names,
    .count = API_HEAP_REGION_NAME_COUNT,
};

static const ApiCodecField api_heap_region_fields[] = {
    {
        .name = "name",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiHeapRegion, name),
        .rule.enumeration = &api_heap_region_name_enum,
    },
    {
        .name = "total",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiHeapRegion, total),
    },
    {
        .name = "free",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiHeapRegion, free),
    },
    {
        .name = "min_free",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiHeapRegion, min_free),
    },
    {
        .name = "largest_block",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiHeapRegion, largest_block),
    },
};

const ApiCodecType api_heap_region_codec = {
    .fields = api_heap_region_fields,
    .field_count = sizeof(api_heap_region_fields) / sizeof(api_heap_region_fields[0]),
    .size = sizeof(ApiHeapRegion),
};

static const ApiCodecField api_heap_holder_fields[] = {
    {
        .name = "tag",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiHeapHolder, tag),
    },
    {
        .name = "current",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiHeapHolder, current),
    },
    {
        .name = "peak",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiHeapHolder, peak),
    },
};

const ApiCodecType api_heap_holder_codec = {
    .fields = api_heap_holder_fields,
    .field_count = sizeof(api_heap_holder_fields) / sizeof(api_heap_holder_fields[0]),
    .size = sizeof(ApiHeapHolder),
};

static const ApiCodecField api_task_run_fields[] = {
    {
        .name = "name",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiTaskRun, name),
    },
    {
        .name = "core",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiTaskRun, core),
    },
    {
        .name = "stack_size",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiTaskRun, stack_size),
    },
    {
        .name = "min_free_stack",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiTaskRun, min_free_stack),
    },
    {
        .name = "run_time_us",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiTaskRun, run_time_us),
    },
};

const ApiCodecType api_task_run_codec = {
    .fields = api_task_run_fields,
    .field_count = sizeof(api_task_run_fields) / sizeof(api_task_run_fields[0]),
    .size = sizeof(ApiTaskRun),
};

static const ApiCodecField api_work_timing_fields[] = {
    {
        .name = "name",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiWorkTiming, name),
    },
    {
        .name = "count",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiWorkTiming, count),
    },
    {
        .name = "total_us",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiWorkTiming, total_us),
    },
    {
        .name = "max_us",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiWorkTiming, max_us),
    },
};

const ApiCodecType api_work_timing_codec = {
    .fields = api_work_timing_fields,
    .field_count = sizeof(api_work_timing_fields) / sizeof(api_work_timing_fields[0]),
    .size = sizeof(ApiWorkTiming),
};

static const ApiCodecField api_performance_app_fields[] = {
    {
        .name = "partition",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiPerformanceApp, partition),
    },
    {
        .name = "size",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiPerformanceApp, size),
    },
    {
        .name = "used",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiPerformanceApp, used),
    },
};

const ApiCodecType api_performance_app_codec = {
    .fields = api_performance_app_fields,
    .field_count = sizeof(api_performance_app_fields) / sizeof(api_performance_app_fields[0]),
    .size = sizeof(ApiPerformanceApp),
};

static const ApiCodecField api_nvs_usage_fields[] = {
    {
        .name = "partition",
        .kind = API_CODEC_TEXT,
        API_CODEC_MEMBER(ApiNvsUsage, partition),
    },
    {
        .name = "used_entries",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiNvsUsage, used_entries),
    },
    {
        .name = "free_entries",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiNvsUsage, free_entries),
    },
    {
        .name = "total_entries",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiNvsUsage, total_entries),
    },
};

const ApiCodecType api_nvs_usage_codec = {
    .fields = api_nvs_usage_fields,
    .field_count = sizeof(api_nvs_usage_fields) / sizeof(api_nvs_usage_fields[0]),
    .size = sizeof(ApiNvsUsage),
};

static const ApiCodecArray api_performance_heap_array = {
    .min_items = 0,
    .max_items = 3,
    .counted = true,
    .count_offset = offsetof(ApiPerformance, heap_count),
};

static const ApiCodecArray api_performance_holders_array = {
    .min_items = 0,
    .max_items = 12,
    .counted = true,
    .count_offset = offsetof(ApiPerformance, holders_count),
};

static const ApiCodecArray api_performance_tasks_array = {
    .min_items = 0,
    .max_items = 24,
    .counted = true,
    .count_offset = offsetof(ApiPerformance, tasks_count),
};

static const ApiCodecArray api_performance_timings_array = {
    .min_items = 0,
    .max_items = 16,
    .counted = true,
    .count_offset = offsetof(ApiPerformance, timings_count),
};

static const ApiCodecArray api_performance_nvs_array = {
    .min_items = 0,
    .max_items = 4,
    .counted = true,
    .count_offset = offsetof(ApiPerformance, nvs_count),
};

static const ApiCodecField api_performance_fields[] = {
    {
        .name = "uptime_us",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiPerformance, uptime_us),
    },
    {
        .name = "heap",
        .kind = API_CODEC_OBJECT,
        API_CODEC_ITEMS(ApiPerformance, heap),
        .array = &api_performance_heap_array,
        .rule.type = &api_heap_region_codec,
    },
    {
        .name = "holders",
        .kind = API_CODEC_OBJECT,
        API_CODEC_ITEMS(ApiPerformance, holders),
        .array = &api_performance_holders_array,
        .rule.type = &api_heap_holder_codec,
    },
    {
        .name = "holder_overhead",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiPerformance, holder_overhead),
    },
    {
        .name = "runtime_allocations",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiPerformance, runtime_allocations),
    },
    {
        .name = "broadcast_drops",
        .kind = API_CODEC_SIGNED,
        API_CODEC_MEMBER(ApiPerformance, broadcast_drops),
    },
    {
        .name = "tasks",
        .kind = API_CODEC_OBJECT,
        API_CODEC_ITEMS(ApiPerformance, tasks),
        .array = &api_performance_tasks_array,
        .rule.type = &api_task_run_codec,
    },
    {
        .name = "timings",
        .kind = API_CODEC_OBJECT,
        API_CODEC_ITEMS(ApiPerformance, timings),
        .array = &api_performance_timings_array,
        .rule.type = &api_work_timing_codec,
    },
    {
        .name = "app",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiPerformance, app),
        .rule.type = &api_performance_app_codec,
    },
    {
        .name = "nvs",
        .kind = API_CODEC_OBJECT,
        API_CODEC_ITEMS(ApiPerformance, nvs),
        .array = &api_performance_nvs_array,
        .rule.type = &api_nvs_usage_codec,
    },
};

const ApiCodecType api_performance_codec = {
    .fields = api_performance_fields,
    .field_count = sizeof(api_performance_fields) / sizeof(api_performance_fields[0]),
    .size = sizeof(ApiPerformance),
};

bool api_event_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiEvent *const union_value = value;
    switch (union_value->type) {
    case API_EVENT_PACKET:
        return api_codec_write(&api_packet_event_codec, &union_value->as.packet, writer, NULL);
    case API_EVENT_TRANSMIT:
        return api_codec_write(&api_transmit_event_codec, &union_value->as.transmit, writer, NULL);
    case API_EVENT_POWER:
        return api_codec_write(&api_power_event_codec, &union_value->as.power, writer, NULL);
    case API_EVENT_SLOT:
        return api_codec_write(&api_slot_event_codec, &union_value->as.slot, writer, NULL);
    case API_EVENT_SWITCH:
        return api_codec_write(&api_switch_event_codec, &union_value->as.switch_, writer, NULL);
    case API_EVENT_SENSOR:
        return api_codec_write(&api_sensor_event_codec, &union_value->as.sensor, writer, NULL);
    case API_EVENT_THROTTLE:
        return api_codec_write(&api_throttle_event_codec, &union_value->as.throttle, writer, NULL);
    case API_EVENT_TRAIN:
        return api_codec_write(&api_train_event_codec, &union_value->as.train, writer, NULL);
    case API_EVENT_LIGHTS:
        return api_codec_write(&api_lights_event_codec, &union_value->as.lights, writer, NULL);
    case API_EVENT_STATUS:
        return api_codec_write(&api_status_event_codec, &union_value->as.status, writer, NULL);
    default:
        api_codec_write_text(writer, "null");
        return !writer->failed;
    }
}

const char *const api_error_code_names[API_ERROR_CODE_COUNT] = {
    [API_ERROR_CODE_BAD_REQUEST] = "bad_request",
    [API_ERROR_CODE_NOT_FOUND] = "not_found",
    [API_ERROR_CODE_CONFLICT] = "conflict",
    [API_ERROR_CODE_QUEUE_FULL] = "queue_full",
    [API_ERROR_CODE_THROTTLES_FULL] = "throttles_full",
    [API_ERROR_CODE_INTERNAL] = "internal",
};

static const ApiCodecEnum api_error_code_enum = {
    .names = api_error_code_names,
    .count = API_ERROR_CODE_COUNT,
};

static const ApiCodecField api_error_body_error_fields[] = {
    {
        .name = "code",
        .kind = API_CODEC_ENUM,
        API_CODEC_MEMBER(ApiErrorBodyError, code),
        .rule.enumeration = &api_error_code_enum,
    },
    {
        .name = "message",
        .kind = API_CODEC_TEXT_POINTER,
        API_CODEC_MEMBER(ApiErrorBodyError, message),
    },
};

const ApiCodecType api_error_body_error_codec = {
    .fields = api_error_body_error_fields,
    .field_count = sizeof(api_error_body_error_fields) / sizeof(api_error_body_error_fields[0]),
    .size = sizeof(ApiErrorBodyError),
};

static const ApiCodecField api_error_body_fields[] = {
    {
        .name = "error",
        .kind = API_CODEC_OBJECT,
        API_CODEC_MEMBER(ApiErrorBody, error),
        .rule.type = &api_error_body_error_codec,
    },
};

const ApiCodecType api_error_body_codec = {
    .fields = api_error_body_fields,
    .field_count = sizeof(api_error_body_fields) / sizeof(api_error_body_fields[0]),
    .size = sizeof(ApiErrorBody),
};

static const char *const api_lights_look_packed_names[] = {
    "color",
    "brightness",
    "effect",
};

static const char *const api_village_schedule_packed_names[] = {
    "on",
    "off",
};

static const char *const api_village_lights_packed_names[] = {
    "first_led",
    "led_count",
    "look",
    "schedule",
};

static const char *const api_village_building_packed_names[] = {
    "id",
    "style",
    "x",
    "y",
    "name",
    "mirror",
    "lights",
};

static const char *const api_track_piece_packed_names[] = {
    "kind",
    "x",
    "y",
    "heading",
    "length",
    "radius",
    "turn",
    "end_x",
    "end_y",
    "end_heading",
    "start_handle",
    "end_handle",
};

static const char *const api_track_zone_packed_names[] = {
    "sensor",
    "start",
};

static const char *const api_village_scenery_packed_names[] = {
    "kind",
    "x",
    "y",
    "size",
    "tint",
    "mirror",
};

const ApiCodecPacked api_packed_types[] = {
    {&api_lights_look_codec, {api_lights_look_packed_names, 3}},
    {&api_village_schedule_codec, {api_village_schedule_packed_names, 2}},
    {&api_village_lights_codec, {api_village_lights_packed_names, 4}},
    {&api_village_building_codec, {api_village_building_packed_names, 7}},
    {&api_track_piece_codec, {api_track_piece_packed_names, 12}},
    {&api_track_zone_codec, {api_track_zone_packed_names, 2}},
    {&api_village_scenery_codec, {api_village_scenery_packed_names, 6}},
};

const size_t api_packed_type_count = 7;

const ApiCodecOrder *api_packed_order(const ApiCodecType *const type) {
    for (size_t i = 0; i < api_packed_type_count; i++) {
        if (api_packed_types[i].type == type) return &api_packed_types[i].order;
    }
    return NULL;
}
