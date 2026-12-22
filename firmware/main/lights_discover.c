/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_discover.h"

#include <stdio.h>

#include "mdns.h"

static void lights_discover_ip(const mdns_ip_addr_t *address, char *const out, const size_t size) {
    for (; address; address = address->next) {
        if (address->addr.type != ESP_IPADDR_TYPE_V4) continue;
        snprintf(out, size, IPSTR, IP2STR(&address->addr.u_addr.ip4));
        return;
    }
}

static ApiLightsController lights_discover_one(const mdns_result_t *const result) {
    ApiLightsController controller = {.port = result->port};
    snprintf(controller.name, sizeof(controller.name), "%s", result->instance_name ? result->instance_name : "");
    if (result->hostname) snprintf(controller.hostname, sizeof(controller.hostname), "%s.local", result->hostname);
    lights_discover_ip(result->addr, controller.ip, sizeof(controller.ip));
    return controller;
}

size_t lights_discover(ApiLightsController *const out, const size_t limit) {
    mdns_result_t *results = NULL;
    if (mdns_query_ptr("_wled", "_tcp", LIGHTS_DISCOVER_MS, limit, &results) != ESP_OK) return 0;
    size_t count = 0;
    for (const mdns_result_t *result = results; result && count < limit; result = result->next) {
        if (result->port == 0) continue;
        out[count++] = lights_discover_one(result);
    }
    mdns_query_results_free(results);
    return count;
}
