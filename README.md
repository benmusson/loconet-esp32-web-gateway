# LocoNet ESP32 Web Gateway

ESP-IDF firmware for the ESP32 LocoNet/RS485 board that bridges a LocoNet bus to Wi-Fi:
a REST + WebSocket API, an OpenAPI description, and a web UI for throttles, switches and sensors.

Built on [`loconet-esp32`](https://github.com/benmusson/loconet-esp32) (git submodule in `components/`).

## Status

- Milestone 1: Wi-Fi with setup access point, mDNS, status LEDs, live LocoNet packet stream
  over WebSocket, built-in monitor page.
- Milestone 2 (current): layout state cache (track power, slots, switches, sensors) built from
  bus traffic, read-only REST endpoints, state-change events, OpenAPI spec and `/docs` page.

Planned: throttle control, React UI, OTA updates.

Everything is served from the device; nothing loads from a CDN, so all pages work in setup mode.

## Build and flash

Requires ESP-IDF v5.5.

```powershell
git clone --recurse-submodules https://github.com/benmusson/loconet-esp32-web-gateway.git
cd loconet-esp32-web-gateway
idf.py set-target esp32
idf.py build
idf.py -p COM4 -b 460800 flash monitor
```

Use 460800 baud: the board's CP2102 corrupts data at 921600.
DIP switch 8 (GPIO2, a strapping pin) must be ON to flash.

## First-time setup

1. With no network saved, the gateway opens an open access point `LocoNet-GW-XXXX`.
2. Join it and browse to `http://192.168.4.1/`.
3. Enter your network name and password under **Wi-Fi network** and save. The gateway restarts and joins it.
4. Browse to `http://loconet-gw.local/` (or the IP shown on the serial log).

If the saved network can't be reached after 5 attempts, the setup access point comes back
while the gateway keeps retrying.

## API

Full description: `GET /openapi.json` (OpenAPI 3.1), browsable at `/docs`.

| Method | Path | Description |
|---|---|---|
| GET | `/api/status` | Firmware, uptime, Wi-Fi, LocoNet counters, track power |
| GET / PUT | `/api/config/wifi` | Saved SSID and hostname; PUT `{"ssid", "password"?, "hostname"?}` saves and restarts |
| GET | `/api/power` | Track power: `on`, `off`, `estop` or `unknown` |
| GET | `/api/slots`, `/api/slots/{slot}` | Loco slots seen on the bus (`?state=active` for in-use/common) |
| GET | `/api/switches`, `/api/switches/{address}` | Switch positions seen on the bus |
| GET | `/api/sensors`, `/api/sensors/{address}` | Sensor states seen on the bus |
| WS | `/api/events` | Every LocoNet packet, plus `power`/`slot`/`switch`/`sensor` change events |

Layout state is passive: items appear once they've been seen on the bus. Timestamps are
milliseconds since boot.

Example events:

```json
{"type":"loconet","dir":"rx","ts":56891,"opcode":"0xB2","name":"OPC_INPUT_REP",
 "raw":"B2 03 70 3E","data":{"address":8,"state":"occupied"}}
{"type":"sensor","ts":56891,"address":8,"state":"occupied","updated_ms":56891}
```

## Status LEDs

| LED | Meaning |
|---|---|
| LED1 | Heartbeat blink every 2 s = running; fast blink = startup error |
| LED2 | Solid = Wi-Fi connected; 2 Hz blink = connecting; double blink = setup access point active |
| LED3 | Solid = LocoNet active and track power on; 1 Hz blink = track power off; 4 Hz blink = emergency stop; off = no traffic for 30 s; flickers per packet |

## Flash layout (16 MB)

`nvs` 16 KB, `otadata`, `phy_init`, two 4 MB OTA app slots, and about 8 MB of LittleFS (`www`) for the web UI.
