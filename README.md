# LocoNet ESP32 Web Gateway

Firmware for the ESP32 LocoNet/RS485 board that puts a LocoNet bus on Wi-Fi. It serves two web apps and an
HTTP and WebSocket API for other programs:

- The Christmas Train app, at `/`, runs one train around a loop of block-detected zones. Anyone can start the
  timetable; the gateway runs the train between two stations on its own, stops it if it stalls, and can start
  and finish the timetable on a weekly schedule.
- The Command Station app, at `/station/`, shows everything on the bus and drives any loco. It runs on
[loconet-esp32](https://github.com/benmusson/loconet-esp32), the ESP-IDF port of
[loconet-c](https://github.com/benmusson/loconet-c).

The UI and the API description are built into the app image, so a firmware update replaces both, and every
page works in setup mode with no internet connection.

## Repository layout

| Path | Contents |
|---|---|
| `firmware/` | The ESP-IDF project: `main/` wires the gateway together and answers the API, `components/` holds the LocoNet state, the train's timetable engine, the mapping to API types and the components any ESP32 web project can use (`web_server`, `api_codec`, `wifi_manager`, `ota_update`, `log_ring`, `crash_dump`, `device`, `network_time`), and `test/` the host tests and the API contract fixtures |
| `apps/train/` | The Christmas Train app (React and Vite) |
| `apps/station/` | The Command Station app |
| `packages/api/` | The API, defined once with TypeBox. The OpenAPI document, the C types, codecs and routes, and the UI's client are generated from it |
| `packages/common/` | Code both apps share: the gateway connection, API requests, the Christmas theme |
| `packages/api-tools/` | Turns a TypeBox API definition into OpenAPI 3.1, C structs with JSON codecs, an ESP-IDF route layer and a typed TypeScript client |
| `packages/ui/` | React components, hooks and theme for device web UIs |
| `packages/generate/` | `npm run generate`, which writes `generated/`, and the CMake check that keeps the build from using stale files |
| `packages/host-tests/` | `npm run test:host`, which runs the host tests and the contract check |
| `packages/sim/` | A simulated gateway: the API and live WebSocket with a train going round, no hardware needed |
| `generated/` | Everything generated from `packages/` and `apps/`: the API's C files, the client's operations table, the OpenAPI document and the built web apps. Committed, never edited by hand |
| `hardware/` | The board's schematic, fabrication files and reference |

## Install

Each [release](https://github.com/benmusson/loconet-esp32-web-gateway/releases/latest) has
`loconet-esp32-web-gateway-merged.bin`, which flashes at 0x0 with DIP switches 6 and 8 ON:

```powershell
esptool.py --chip esp32 -p COM6 -b 460800 write_flash 0x0 loconet-esp32-web-gateway-merged.bin
```

Later releases install from the Command Station's System page: download `loconet-esp32-web-gateway.bin` and
choose it under Firmware. A tag starting with `v` runs every check and build, then makes the release.

## Build and flash

The firmware build needs only ESP-IDF 5.5. The generated C files and the built web apps are committed in
`generated/`, so `idf.py -C firmware build` uses them as they are.

```powershell
git clone https://github.com/benmusson/loconet-esp32-web-gateway.git
cd loconet-esp32-web-gateway
idf.py -C firmware build
idf.py -C firmware -p COM6 -b 460800 flash monitor
```

DIP switches 6 and 8 must be ON to flash. Use 460800 baud; the board's CP2102 corrupts data at 921600.
After the first serial flash, update over the network (see [Remote maintenance](#remote-maintenance)).

## First-time setup

With no network saved, the gateway opens an open access point named `LocoNet-GW-` and the last four hex
digits of its MAC address. Join it, browse to `http://192.168.4.1/`, and enter your network on the System
page. The gateway restarts, joins the network and answers at `http://loconet-gw.local/`.

If the saved network can't be joined after 5 attempts, the setup access point opens again while the gateway
keeps trying. If you change the network and the new one never connects, the gateway goes back to the old
one on its own.

## Christmas Train

One train runs a loop divided into zones, each with a block detector that reports through OPC_INPUT_REP. The
zones are passed in order. The gateway itself runs the train, so it keeps going with no phone or browser open:

- Timetable: trips between stations, each with its own direction, pace (leisurely, regular or express) and
  sometimes extra laps past the destination, and a varied wait at each station. The next four trips, with
  departure and arrival estimates from the zone times, are in the train status.
- Finish at the next station: the train skips any laps left, runs on to the next station, parks there and
  turns its lights off. The schedule's stop time finishes the same way.
- Stall detection: if the train doesn't cross its zone within the zone's timeout, scaled up for slower
  speeds, the gateway stops it and says where. If track power goes off, it stops the train and says so
  instead. If it doesn't know where the train is, it runs forward at leisurely speed until a zone reports it.
- Schedule: on each enabled day of the week, the timetable starts at the start time and finishes at the next
  station at the stop time, in the configured time zone. A stop time before the start time is after midnight.
- Clock: set by a network time server (pool.ntp.org unless changed, or off), or by hand from a phone when the
  gateway has no internet.
- Statistics: crossing times per zone, scaled to regular speed, kept on the gateway.
- Driving by hand ends the timetable; stall detection stays on while the train moves. Function buttons alone
  leave the timetable running.

The app at `/` shows a Victorian village at night with the train moving between its stations, a ticket with
the status in plain words, a departure board, Start the trains, Finish at the next station, and the train's
buttons (Lights). It works on a phone, a tablet and a desktop. Setup learns the track spots on a first
lap, so nobody types sensor numbers. Settings also has a test lap that checks every track spot, and a backup
to download and restore.

Zones, the loco address, speeds, function buttons, the timetable and the schedule are set in the app and kept on
the gateway (`PUT /api/train/settings`). A firmware update keeps them: settings saved by an older version are
converted to the new shape, and a value the old version didn't have takes its default.

## Command Station app

The app at `/station/` is for people who want everything on the bus. On a desktop it has a sidebar and a
command palette (Ctrl+K or Cmd+K): type `12` to throw or close switch 12 or drive loco 12, `f0 3` for a
function, `release 3`, or a page name. Alt+1 to Alt+7 jump between pages, P switches track power, and the
arrow keys and Space drive the focused throttle.

- Overview: track power, the Christmas Train with its zones, throttles, sensors, switches and bus traffic.
- Throttles: acquire a loco by address, or take over one held elsewhere. Speed, direction, stop and
  emergency stop, F0 to F28 (named for the train's loco), release.
- Train: the train's state and its cause when stopped, zone trip times against their average, laps, a
  diagnosis of stalls with a link to the sensor's traffic, and the train's controls.
- Layout: switches, sensors (named by zone) and command station slots.
- Monitor: every packet on the bus, decoded and colour-coded by kind, with repeats folded and a filter.
  Messages the gateway failed to send are marked.
- System: status, Wi-Fi settings, firmware update, restart, log and crash dump.
- API: the OpenAPI document, rendered.

## API

`GET /openapi.json` returns the OpenAPI 3.1 document, and the API page in the UI renders it.

Writes return 202 at once. The gateway queues the LocoNet messages and reports what happened as events on
the `/api/events` WebSocket: its first message is a snapshot of the whole state, and every later one is an
event. Layout state is built from bus traffic, so a switch or sensor appears once the gateway has seen a
message about it. Times are milliseconds since the gateway started.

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

Drive loco 3 from PowerShell:

```powershell
$gateway = "http://loconet-gw.local"
Invoke-RestMethod -Method Post "$gateway/api/throttles" -ContentType application/json -Body '{"address": 3}'
Invoke-RestMethod -Method Patch "$gateway/api/throttles/3" -ContentType application/json -Body '{"speed": 20, "functions": {"0": true}}'
Invoke-RestMethod -Method Delete "$gateway/api/throttles/3"
```

## Development

Working on the UI or the API needs Node.js 24. After changing anything in `apps/` or `packages/`, run
`npm run generate` and commit what it changes in `generated/`:

- `generated/c/`: `api_types.h` and `api_types.c` hold a struct or enum for each schema and the functions that
  encode and decode it. `api_routes.h` and `api_routes.c` hold the route table, the declaration of each typed
  handler and the functions that send its replies.
- `generated/ts/operations.ts`: each operation's method and path, for the web apps' client.
- `generated/openapi.json`: the OpenAPI document the gateway serves.
- `generated/web/`: the built Christmas Train and Command Station apps, served at `/` and `/station/`.

The files in `generated/` are never edited by hand. Each source file starts with a line saying so and the
SHA-256 of its inputs; `generated/api.sha256` and `generated/web.sha256` hold the same hashes for the API and
the web apps. The inputs are listed in `packages/generate/inputs/`. `npm run generate` only writes files whose
content changed.

Every firmware or host test build hashes the inputs again. When they match the stamps, it uses `generated/`
as it is. When they don't and npm is installed, it runs `npm ci` if needed and `npm run generate`. Without
npm it stops with `API or UI sources changed: run npm run generate`. CI fails when `npm run generate`
changes anything in `generated/`.

The web apps call the API through `gateway` in `packages/common`, which `createClient` builds from the route
table's types and the operations table, imported as `@loconet-web-gateway/api/operations`. The table holds only
each operation's method and path. The train app checks its settings against the `TrainConfig` schema, which
loads with the settings pages.

Both apps route with React Router on plain paths, such as `/settings/places/2` and `/station/monitor`. The
firmware answers a path without a file extension with the index.html of the app it falls under, so a reload
or a saved link opens the same page. TanStack Query holds the gateway's state. The event WebSocket writes each
message into the query cache, and fetched settings refresh after every reconnect.
Motion animates page changes, Vaul draws the bottom sheets, React Aria handles presses and form controls, and
the icons are Lucide's.

```powershell
npm install
npm test
npm run check
npm run generate
```

`npm run check` runs Biome and type checks every workspace, as CI does; `npm run format` applies Biome's
formatting and safe fixes.

To work on the UI against a running gateway:

```powershell
$env:GATEWAY = "http://loconet-gw.local"
npm run dev -w @loconet-web-gateway/train
```

Or against the simulated gateway in `packages/sim`. It answers every route of the API, checking path
parameters and bodies against the schemas as the firmware does, sends the live WebSocket and runs
the firmware's train logic (timetable, estimates, stall timeouts and the schedule) on a loop of
eight zones. It also serves the apps built by `npm run generate`. It takes these flags:

- `--fresh`: never set up, so the schema's default settings are in use.
- `--unknown`: the gateway doesn't know where the train is; starting the timetable finds it.
- `--stalled`: the train starts stalled in the timetable.
- `--stall-soon`: the train stops making progress after a few zones, so it stalls.
- `--no-functions`: the train has no function buttons, not even the lights.
- `--extra-buttons`: a bell and a whistle beside the lights, as another loco might have.
- `--busy`: sensor reports from other devices four times a second.
- `--fast`: shorter zones and waits of 4 to 10 s, so trips come quickly.

```powershell
npm start -w @loconet-web-gateway/sim -- --fresh
$env:GATEWAY = "http://localhost:5300"
npm run dev -w @loconet-web-gateway/train
```

`npm test -w @loconet-web-gateway/sim` checks every response and event the simulator sends against the
API schemas.

`npm run bench -w @loconet-web-gateway/train -- http://10.200.0.92 http://loconet-gw.local --runs 7` loads the
Christmas Train app from a gateway in WebKit at iPhone size and in Chromium, each run in a new profile and then
again from its cache, and prints the median, minimum and maximum of each step from the name lookup to the train
on the map.

### Adding an endpoint

1. Add the schemas to `packages/api/src/schemas` and the route to a file in `packages/api/src/routes`. A route that
   takes a body or path parameters needs a 400 response. Every string the gateway receives needs a
   `maxLength` and every array a `maxItems`; generation stops and names the field when one is missing.
2. Run `npm run generate`. The new operation is now on `gateway`, with its parameters, body and response
   typed, and `generated/c/api_routes.h` declares the handler with typed arguments, such as
   `esp_err_t api_drive_train(httpd_req_t *req, const ApiTrainDrive *body)`, and a reply function for each
   success status, such as `api_drive_train_accepted(req, &status)`.
3. Write the handler in `firmware/main/api_<tag>.c`. It runs only after the body and parameters have been read and
   checked; a request that breaks a rule gets a 400 that names the field and the rule, such as
   `speed: must be at most 126`.
4. Where the gateway keeps its own structs, such as layout state in loconet-c's types, convert them in
   `firmware/components/gateway_api/api_map_*.c` so the compiler checks every field. Data that exists for the
   API uses the generated type itself: `TrainConfig` is `ApiTrainConfig` and `Status` is `ApiStatus`, so a new
   setting or status field needs C only where it is used.
5. Commit the changes in `generated/` with the source.

### Generated C

A named schema becomes `Api<Name>`. An unnamed object or enum is named after where it is used, such as
`ApiTrainStatusSchedule` for the `schedule` of `TrainStatus`. A string with a `maxLength` is a char array one byte
longer; a string without one is a `const char *` that must stay valid while it is encoded, so it can only be
sent. A union of string literals is an enum with a `_COUNT` and a `_names` table. An optional or nullable
field has a `bool has_<name>` before it, false when the field is missing or null. An array with a `maxItems`
is held in the struct, with a `size_t <name>_count` unless its length is fixed. An array without one can only
be sent: it is a list that encodes one item at a time from a `next` function, so a list of slots needs no
storage. A record of numbered booleans, such as the functions in a drive request, is an `ApiFlags` bit mask. A
free-form object is an `ApiJson` built while it is encoded. A union of objects with a `type` literal is a
tagged union, such as `ApiEvent`.

The structs are encoded and decoded by the `api_codec` component from field tables in
`generated/c/api_types.c`, which the `api_types` component builds; `main` builds `api_routes.c`. Decoding
checks every bound the schema gives; string lengths are counted in bytes. The C codec checks the patterns
listed in `packages/api-tools/src/utils/knownPatterns`, and generation stops on any other. A struct the
gateway receives gets an `api_<name>_default` constant when its schema gives defaults, and when every field has
one, a lenient decoder that keeps the default of a missing field. The train's settings are an `ApiTrainConfig`, its defaults
are `api_train_config_default`, and its saved settings are read leniently after
`firmware/components/train/train_saved_migrate.c` has brought an older shape up to date.

The host tests build the firmware's state machines, the generated codecs and the mapping code with gcc or
clang and run them. They build `api_codec`, `api_types`, `loconet_state`, `train`, `gateway_state` and
`gateway_api` from each component's own `CMakeLists.txt`, with a host `idf_component_register` in
`firmware/test/CMakeLists.txt`. The contract check then validates the encoders' output against the API schemas.
`npm run test:host` does both and needs cmake and a C compiler; on Windows, run it in WSL or a Linux
container. Arguments after `--` go to cmake, so `npm run test:host -- -DGATEWAY_SANITIZE=ON` builds with the
address and undefined behaviour sanitizers, as CI does. Without npm:

```sh
cmake -S firmware/test -B build/host
cmake --build build/host
./build/host/gateway_tests
```

C is formatted with clang-format 21 (`.clang-format`), TypeScript with Biome (`biome.json`). Both skip
`generated/`; the generator writes C that clang-format leaves as it is.

## Remote maintenance

Update the firmware over the network:

```powershell
curl.exe -X POST --data-binary "@firmware/build/loconet-esp32-web-gateway.bin" http://loconet-gw.local/api/system/firmware
```

The gateway restarts into the other OTA slot. `GET /api/status` shows `system.ota_state` as
`pending_verify` until the new image has kept a network connection for 15 s, then `valid`. If it crashes,
hangs or has no network within 2 minutes, the bootloader goes back to the previous image. An image built
for another project is refused.

After a crash, `system.reset_reason` is `panic` or a watchdog and `system.crash_dump` is true. Decode the
dump with the ELF of the build that crashed:

```powershell
curl.exe -o crash-dump.elf http://loconet-gw.local/api/system/crash-dump
idf.py -C firmware coredump-info -c crash-dump.elf
curl.exe -X DELETE http://loconet-gw.local/api/system/crash-dump
```

Changes to the bootloader or partition table still need a serial flash.

## Status LEDs

| LED | GPIO | Meaning |
|---|---|---|
| LED1 | 19 | Blinks every 2 s while running, fast after a startup error |
| LED2 | 21 | On when joined to Wi-Fi, blinking while joining, double-blinking with the setup access point open |
| LED3 | 22 | On with track power on, slow blink with power off, fast blink in emergency stop, off after 30 s without traffic; flickers on each packet |

## Flash layout

16 MB, from `firmware/partitions.csv`: `nvs` (16 KB), `otadata`, `phy_init`, two 4 MB OTA app slots and a
64 KB `coredump` partition. The rest is unused.

## Hardware

The firmware runs on the ESP32 LocoNet/RS485 board v1. The board carries an ESP32-WROOM-32D (16 MB
flash), a CP2102 USB-C serial port, a LocoNet interface on two RJ12 jacks, a MAX3485 RS485 interface, three
LEDs and an 8-way DIP switch. It needs a command station or another device on the bus to supply the LocoNet pull-up.

[hardware/README.md](hardware/README.md) covers the GPIO map, the LocoNet and RS485 circuits, the strapping
pins, the USB driver and the design files. DIP switches 6 and 8 must be ON at power-up and for flashing.
## License

GPL-3.0-or-later. See [LICENSE](LICENSE).
