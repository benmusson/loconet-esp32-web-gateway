/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "performance.h"

#include <string.h>

#include "esp_image_format.h"
#include "esp_ota_ops.h"
#include "nvs.h"

static const char *const performance_nvs_partitions[] = {"nvs", "village"};

static int64_t performance_app_used(const esp_partition_t *const partition) {
    static int64_t used = -1;
    if (used >= 0) return used;
    const esp_partition_pos_t position = {.offset = partition->address, .size = partition->size};
    esp_image_metadata_t metadata;
    used = esp_image_get_metadata(&position, &metadata) == ESP_OK ? (int64_t)metadata.image_len : 0;
    return used;
}

void performance_read_flash(ApiPerformance *const out) {
    const esp_partition_t *const running = esp_ota_get_running_partition();
    out->app = (ApiPerformanceApp){
        .size = running ? (int64_t)running->size : 0,
        .used = running ? performance_app_used(running) : 0,
    };
    if (running) strlcpy(out->app.partition, running->label, sizeof(out->app.partition));
    out->nvs_count = 0;
    for (size_t i = 0; i < sizeof(performance_nvs_partitions) / sizeof(performance_nvs_partitions[0]); i++) {
        nvs_stats_t stats;
        if (nvs_get_stats(performance_nvs_partitions[i], &stats) != ESP_OK) continue;
        ApiNvsUsage *const usage = &out->nvs[out->nvs_count++];
        *usage = (ApiNvsUsage){
            .used_entries = (int64_t)stats.used_entries,
            .free_entries = (int64_t)stats.free_entries,
            .total_entries = (int64_t)stats.total_entries,
        };
        strlcpy(usage->partition, performance_nvs_partitions[i], sizeof(usage->partition));
    }
}
