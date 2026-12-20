# LocoNet ESP32 Web Gateway

ESP-IDF firmware for the ESP32 LocoNet/RS485 board that bridges a LocoNet bus to Wi-Fi:
a REST + WebSocket API, an OpenAPI description, and a web UI for throttles, switches and sensors.

Built on [`loconet-esp32`](https://github.com/benmusson/loconet-esp32) (git submodule in `components/`).

## Status

- Milestone 1: Wi-Fi with setup access point, mDNS, status LEDs, live LocoNet packet stream
  over WebSocket, built-in monitor page.
- Milestone 2: layout state cache (track power, slots, switches, sensors) built from
  bus traffic, read-only REST endpoints, state-change events, OpenAPI spec and `/docs` page.
- Milestone 3: LocoNet transmit with collision detection, throttles (acquire, steal,
  drive, F0-F28, release), switch and track power control, OTA updates with automatic
  rollback, HTTP log and crash-dump access.
- Milestone 4 (current): React web UI (throttles, layout, monitor, system pages) embedded in
  the app image, so one OTA updates firmware and UI together.

Everything is served from the device; nothing loads from a CDN, so all pages work in setup mode.

## Build and flash

Requires ESP-IDF v5.5 and Node.js (the web UI in `web/` is built and embedded by `idf.py build`).

```powershell
git clone --recurse-submodules https://github.com/benmusson/loconet-esp32-web-gateway.git
cd loconet-esp32-web-gateway
idf.py set-target esp32
idf.py build
idf.py -p COM4 -b 460800 flash monitor
```

Use 460800 baud: the board's CP2102 corrupts data at 921600. After the first serial flash,
use OTA (see Remote maintenance).
DIP switch 8 (GPIO2, a strapping pin) must be ON to flash.

## First-time setup

1. With no network saved, the gateway opens an open access point `LocoNet-GW-XXXX`.
2. Join it and browse to `http://192.168.4.1/`.
3. Enter your network name and password under **Wi-Fi network** and save. The gateway restarts and joins it.
4. Browse to `http://loconet-gw.local/` (or the IP shown on the serial log).

If the saved network can't be reached after 5 attempts, the setup access point comes back
while the gateway keeps retrying.

## Web UI

Open `http://loconet-gw.local/`. Pages:

- **Throttles**: acquire locos by address (or take over one driven elsewhere), speed slider,
  direction, stop/E-stop, F0-F28, release. Lists other locos on the layout.
- **Layout**: switches (throw/close), sensor occupancy, command station slots.
- **Monitor**: live LocoNet packets, decoded, with filtering.
- **System**: status, Wi-Fi settings, firmware upload (OTA), restart, log, crash dump.

The UI lives in `web/` (React + Vite + TypeScript). Components are in `web/src/ui/`: plain CSS
modules with shadcn-style design tokens (`web/src/ui/core/tokens.css`), no CSS framework, no
runtime CDN. Light and dark themes follow the system, with a toggle.

Develop against a real gateway without flashing:

```powershell
cd web
$env:GATEWAY = "http://loconet-gw.local"   # or the board's IP
npm run dev
```

The dev server proxies `/api`, the WebSocket and `/docs` to the gateway. `npm run format` runs
Prettier.

Plain HTTP responses close their connection (`Connection: close`) so the gateway's few sockets
stay free for WebSocket clients.

## API

Full description: `GET /openapi.json` (OpenAPI 3.1), browsable at `/docs`.

| Method | Path | Description |
|---|---|---|
| GET | `/api/status` | Firmware, uptime, Wi-Fi, LocoNet counters, track power |
| GET / PUT | `/api/config/wifi` | Saved SSID and hostname; PUT `{"ssid", "password"?, "hostname"?}` saves and restarts |
| GET / PUT | `/api/power` | Track power: `on`, `off`, `estop` (or `unknown` when reading) |
| GET | `/api/slots`, `/api/slots/{slot}` | Loco slots seen on the bus (`?state=active` for in-use/common) |
| POST | `/api/slots/refresh` | Ask the command station for every slot's data |
| GET / POST | `/api/switches`, `/api/switches/{address}` | Switch positions; POST `{"position": "closed" \| "thrown"}` |
| GET | `/api/sensors`, `/api/sensors/{address}` | Sensor states seen on the bus |
| GET / POST | `/api/throttles` | Throttles held by the gateway; POST `{"address", "steal"?}` acquires a loco |
| GET / PATCH / DELETE | `/api/throttles/{address}` | PATCH `{"speed": 0..126, "direction", "emergency_stop", "functions"}`; DELETE releases |
| POST | `/api/system/ota` | Install firmware (body: the `.bin`) |
| POST | `/api/system/reboot` | Restart |
| GET | `/api/system/log` | Recent console log (text) |
| GET / DELETE | `/api/system/coredump` | Last crash dump (ELF core) |
| WS | `/api/events` | Every LocoNet packet (`rx`/`tx`), plus `power`/`slot`/`switch`/`sensor`/`throttle` events |

Layout state is passive: items appear once they've been seen on the bus. Timestamps are
milliseconds since boot.

Example events:

```json
{"type":"loconet","dir":"rx","ts":56891,"opcode":"0xB2","name":"OPC_INPUT_REP",
 "raw":"B2 03 70 3E","data":{"address":8,"state":"occupied"}}
{"type":"sensor","ts":56891,"address":8,"state":"occupied","updated_ms":56891}
```

Example: drive loco 3.

```powershell
$gw = "http://loconet-gw.local"
Invoke-RestMethod -Method Post  "$gw/api/throttles"   -ContentType application/json -Body '{"address": 3}'
Invoke-RestMethod -Method Patch "$gw/api/throttles/3" -ContentType application/json -Body '{"speed": 20, "direction": "forward", "functions": {"0": true}}'
Invoke-RestMethod -Method Delete "$gw/api/throttles/3"
```

## Remote maintenance (no serial cable)

Once flashed over serial, the gateway can be updated and debugged entirely over HTTP.

**Update firmware:**

```powershell
idf.py build
curl.exe -X POST --data-binary "@build/loconet-esp32-web-gateway.bin" http://loconet-gw.local/api/system/ota
```

The gateway restarts into the new image (in the other OTA slot). `GET /api/status` shows
`system.partition` and `system.ota_state`: `pending_verify` at first, then `valid` once the new
image has stayed on Wi-Fi for 15 s. If it crashes, hangs (task watchdog), or can't get on Wi-Fi
within 2 minutes, the bootloader rolls back to the previous image automatically. Uploads for a
different project are rejected.

**Logs:** `GET /api/system/log` returns the console output since boot.

**Crashes:** after a crash, `GET /api/status` shows `system.reset_reason` (e.g. `panic`) and
`system.coredump: true`. Download and decode it with the ELF of the *exact* build that crashed,
so keep `build/loconet-esp32-web-gateway.elf` for every image you install:

```powershell
curl.exe -o coredump.elf http://loconet-gw.local/api/system/coredump
idf.py coredump-info --core coredump.elf
curl.exe -X DELETE http://loconet-gw.local/api/system/coredump
```

**Wi-Fi changes:** if settings saved with `PUT /api/config/wifi` can't connect after 5 attempts,
the gateway restores the previous network and restarts, so a typo can't lock you out.

**Testing rollback:** `idf.py -B build-crash -DGATEWAY_TEST_CRASH_ON_BOOT=1 build` makes an image
that crashes 3 s after boot. Uploading it should leave the gateway back on the previous image with
a core dump stored.

Changes to the bootloader, partition table or `sdkconfig` options that affect the bootloader
still need a serial flash.

## Status LEDs

| LED | Meaning |
|---|---|
| LED1 | Heartbeat blink every 2 s = running; fast blink = startup error |
| LED2 | Solid = Wi-Fi connected; 2 Hz blink = connecting; double blink = setup access point active |
| LED3 | Solid = LocoNet active and track power on; 1 Hz blink = track power off; 4 Hz blink = emergency stop; off = no traffic for 30 s; flickers per packet |

## Flash layout (16 MB)

`nvs` 16 KB, `otadata`, `phy_init`, two 4 MB OTA app slots, a spare ~8 MB data partition (`www`),
and a 64 KB `coredump` partition.

## Hardware

The firmware runs on the ESP32 LocoNet/RS485 board v1. The board carries an ESP32-WROOM-32D (16 MB
flash), a CP2102 USB-C serial port, a LocoNet interface on two RJ12 jacks, a MAX3485 RS485 interface, three
LEDs and an 8-way DIP switch. It needs a command station or another device on the bus to supply the LocoNet pull-up.

[hardware/README.md](hardware/README.md) covers the GPIO map, the LocoNet and RS485 circuits, the strapping
pins, the Windows driver and the design files. DIP switches 6 and 8 must be ON at power-up and for flashing.
