# loconet-esp32-web-gateway

Firmware for the ESP32 LocoNet/RS485 board that puts a LocoNet bus on Wi-Fi. It runs on
[loconet-esp32](https://github.com/benmusson/loconet-esp32), the ESP-IDF port of
[loconet-c](https://github.com/benmusson/loconet-c), and serves two web apps and an HTTP and WebSocket API:

- The Christmas Train app at `/` runs one train around a loop of block-detected zones, between two stations,
  on a weekly schedule. See [apps/train](apps/train/README.md).
- The Command Station app at `/station/` shows everything on the bus and drives any loco. See
  [apps/station](apps/station/README.md).

The apps and the API description are built into the firmware, so an update replaces all three, and every page
works with no internet connection.

## Using it

Flash `loconet-esp32-web-gateway-merged.bin` from the
[latest release](https://github.com/benmusson/loconet-esp32-web-gateway/releases/latest) at 0x0, with DIP
switches 6 and 8 ON:

```powershell
esptool.py --chip esp32 -p COM6 -b 460800 write_flash 0x0 loconet-esp32-web-gateway-merged.bin
```

With no network saved, the gateway opens an access point named `LocoNet-GW-` and the last four hex digits of its
MAC address. Join it, browse to `http://192.168.4.1/` and enter your network on the System page. The gateway
restarts, joins it and answers at `http://loconet-gw.local/`. If the network can't be joined, the setup access
point opens again; if a changed network never connects, the gateway goes back to the old one.

Later releases install from the Command Station's System page, under Firmware.
[firmware/README.md](firmware/README.md) covers network updates, crash dumps, the status LEDs and the flash
layout.

## API

`GET /openapi.json` returns the OpenAPI 3.1 document, and the Command Station's API page renders it. Writes
return 202 at once, and the gateway reports what happened as events on the `/api/events` WebSocket: its first
message is a snapshot of the whole state. Layout state is built from bus traffic, so a switch or sensor appears
once the gateway has seen a message about it.

| Method | Path | |
|---|---|---|
| GET | `/api/status` | Firmware, system, network and LocoNet counters |
| GET, PUT | `/api/power` | Track power: `on`, `off` or `emergency_stop` |
| GET | `/api/slots`, `/api/slots/{slot}` | Command station slots seen on the bus |
| POST | `/api/slots/scan` | Request every loco slot from the command station |
| GET | `/api/switches`, `/api/switches/{address}` | Switches seen on the bus |
| PUT | `/api/switches/{address}` | Set a switch: `{"direction": "closed"}` or `"thrown"` |
| GET | `/api/sensors` | Sensor inputs seen on the bus |
| GET, POST | `/api/throttles` | Throttles the gateway holds; POST `{"address": 3}` acquires a loco |
| GET, PATCH, DELETE | `/api/throttles/{address}` | PATCH speed, direction, emergency stop and functions; DELETE releases |
| GET, PATCH | `/api/train` | The train's state and zone; PATCH drives it by hand |
| POST | `/api/train/start`, `/api/train/finish`, `/api/train/stop` | Start the timetable, finish at the next station, or stop |
| GET, PUT | `/api/train/settings` | The train, its zones, timetable and schedule |
| GET | `/api/events` | WebSocket: snapshot, then events |
| GET, PUT | `/api/system/network` | Wi-Fi settings; PUT saves and restarts |
| GET, POST | `/api/system/time` | The clock and how it was set; POST `{"unix_ms": ...}` sets it by hand |
| PUT | `/api/system/time/settings` | Network time on or off, and its server |
| POST | `/api/system/firmware` | Install firmware (body: the `.bin`) |
| POST | `/api/system/restart` | Restart |
| GET | `/api/system/log` | Recent log output |
| GET, DELETE | `/api/system/crash-dump` | The last crash dump |

[packages/api](packages/api/README.md) covers adding an endpoint and the generated C.

## Building

The firmware needs only ESP-IDF 5.5. The generated C and the built web apps are committed in `generated/`.

```powershell
idf.py -C firmware build
idf.py -C firmware -p COM6 -b 460800 flash monitor
```

Use 460800 baud; the board's CP2102 corrupts data at 921600.

The apps and the API need Node.js 24. After changing anything in `apps/` or `packages/`, run
`npm run generate` and commit what it changes in `generated/`.

```powershell
npm install
npm run check
npm test
npm run generate
```

To work on an app, point Vite at a gateway, or at the simulated one in [packages/sim](packages/sim/README.md):

```powershell
$env:GATEWAY = "http://loconet-gw.local"
npm run dev -w @loconet-web-gateway/train
```

| Path | Contents |
|---|---|
| `firmware/` | The ESP-IDF project and its host tests |
| `apps/train/`, `apps/station/` | The two web apps (React and Vite) |
| `packages/api/` | The API in TypeBox |
| `packages/api-tools/` | TypeBox to OpenAPI, C codecs and routes, and a typed client |
| `packages/common/`, `packages/ui/` | Code both apps share, and the UI kit |
| `packages/generate/`, `packages/host-tests/` | `npm run generate` and `npm run test:host` |
| `packages/sim/` | The simulated gateway |
| `generated/` | Everything generated; never edited by hand |
| `hardware/` | The board's schematic, fabrication files and reference |

## Formatting

C uses clang-format 21 (`.clang-format`) and TypeScript uses Biome (`biome.json`); both skip `generated/`.
`npm run check` fails on unformatted TypeScript and `npm run format` fixes it.

## Hardware

The ESP32 LocoNet/RS485 board v1 carries an ESP32-WROOM-32D with 16 MB of flash, a CP2102 USB-C serial port, a
LocoNet interface on two RJ12 jacks, a MAX3485 RS485 interface, three LEDs and an 8-way DIP switch. It needs a
command station or another device on the bus to supply the LocoNet pull-up. DIP switches 6 and 8 must be ON at
power-up and for flashing. [hardware/README.md](hardware/README.md) covers the pins, the circuits and the
design files.

## Licence

GPL-3.0-or-later. See [LICENSE](LICENSE).
