# Firmware

The ESP-IDF project. `main/` boots the gateway, glues the parts together and answers the API. `test/` holds the host
tests and the API contract fixtures. `components/`:

| Component | Job |
|---|---|
| `loconet_state` | The layout as LocoNet reports it: power, slots, switches, sensors, throttles and recent packets |
| `gateway_state` | Everything the gateway task owns, in one struct |
| `train` | The train's timetable, schedule, motion and learning |
| `lights` | The village lights: moments, visits, sunset, the weather schedule, and which segments need sending |
| `wled` | The WLED protocol: segment messages, WebSocket frames, board info and effects |
| `outbound_http` | The task for outgoing network: the WebSocket link to WLED, HTTP fetches, the weather and finding boards |
| `village` | The village layout and its saved form |
| `settings` | A settings resource: load, check, save and apply |
| `api_types` | The API's types and codecs, generated from the schema |
| `api_map` | Gateway state mapped to API types |
| `api_codec` | A streaming JSON reader and writer driven by the generated field tables |
| `web_server` | The HTTP and WebSocket server, its scratch area and broadcast ring |
| `frame_ring` | Encoded messages of any length packed into a fixed buffer, taken out in order |
| `perf` | Heap holders, timings and the count of allocations after boot |
| `wifi_manager`, `network_time`, `ota_update`, `log_ring`, `crash_dump`, `device` | Wi-Fi and mDNS, the clock, firmware updates, the log, crash dumps and the board itself |
| `local_clock`, `xorshift`, `array_count` | Clock text and minutes, a small random number generator, and counting array items |

## Updating over the network

```powershell
curl.exe -X POST --data-binary "@firmware/build/loconet-esp32-web-gateway.bin" http://loconet-gw.local/api/system/firmware
```

The gateway restarts into the other OTA slot. `GET /api/status` shows `system.ota_state` as `pending_verify`
until the new image has kept a network connection for 15 s, then `valid`. If it crashes, hangs or has no network
within 2 minutes, the bootloader goes back to the previous image. An image built for another project is refused.
Changes to the bootloader or partition table still need a serial flash.

## Crash dumps

After a crash, `system.reset_reason` is `panic` or a watchdog and `system.crash_dump` is true. Decode the dump
with the ELF of the build that crashed:

```powershell
curl.exe -o crash-dump.elf http://loconet-gw.local/api/system/crash-dump
idf.py -C firmware coredump-info -c crash-dump.elf
curl.exe -X DELETE http://loconet-gw.local/api/system/crash-dump
```

## Host tests

The host tests build the firmware's state machines, the generated codecs and the mapping code with gcc or clang
and run them, then check the encoders' output against the API schemas. `npm run test:host` needs cmake and a C
compiler; on Windows, run it in WSL or a Linux container. `npm run test:host -- -DGATEWAY_SANITIZE=ON` adds the
address and undefined behaviour sanitizers, as CI does.

The simulator is a TypeScript port of the train and lights cores, so the two are held to the same answers by the JSON
files in `test/vectors`: the pure functions both have, train settings and what is wrong with them, and train and
lights scenarios of steps with the status expected after each. The `conformance` host test replays them against the
C, and the simulator's tests replay them against its port. A change on either side that the other doesn't make fails
one of them.

## Fuzzing

Every request body and every setting read from NVS goes through the firmware's own streaming JSON reader, so it is
fuzzed with libFuzzer. There are four targets in `test/fuzz`: request bodies through each generated codec, handed
over a byte at a time, in 256-byte chunks and in random chunks, then written back out and read again; the settings
stores reading NVS heads, parts and the single string or blob older firmware saved; saved settings text read by
version; and path lookups in replies from a WLED board or the weather service.

`test/fuzz/fuzz.sh` builds the targets with clang, the address and undefined behaviour sanitizers, runs them side by
side for 15 minutes each and merges what they found into `test/fuzz/corpus`. `FUZZ_SECONDS`, `FUZZ_FORKS` and
`FUZZ_TARGETS` change how long, how many processes per target and which targets. It needs clang with libFuzzer, as
the `loconet-host-tools` image has. An input that once broke something goes in `test/fuzz/regressions`, named for
what it found.

The host tests replay both folders on every run, with no fuzzing, and read four 10 MB inputs that must each finish
within a few seconds, to catch reading that slows down as input grows.

## Memory

The gateway's own code takes nothing from the heap once it has booted. Everything it needs while running is static,
sized when it is built, and owned by one task or one lock, so a request or an event can't fail for want of memory
and saving settings always puts them to use. ESP-IDF still allocates for Wi-Fi, lwIP, sockets and NVS.

| What | Where it lives | Who owns it |
|---|---|---|
| Request bodies, replies, the performance reading, firmware upload and crash dump chunks, the event stream's first snapshot | One 11 KB scratch area, emptied at the start of each request | The web server's task, which handles one request at a time and also runs the queued broadcasts |
| Streamed responses | One codec writer | The web server's task |
| Events from LocoNet, the train and the throttles | One event | The gateway lock |
| The lights' schedule: the moments and when to read the weather | Part of the lights, run from the gateway task's tick | The lights lock, taken inside the gateway lock |
| Lights events, and the lights settings being checked or applied | One event and one working copy of the lights | The lights lock |
| Status events | One event | The `esp_timer` task |
| Messages waiting to go out on `/api/events` | A 6 KB ring the messages are packed into one after another, each up to 2 KB, and a writer | The broadcast lock |
| Reading and saving settings | One 2 KB part buffer and a writer | Boot, then the web server's task, which makes every save |
| Replies from the WLED board and the weather service | One 4 KB buffer; the effects go straight into the lights | The `outbound_http` task, which keeps the link to the board, sends what the schedule marks pending and makes the readings it asks for, waiting at most 2 s at a step |

When the ring has no room for an event, or an event is longer than 2 KB, the event is dropped and counted, and the
web server closes every event stream once the ring has drained. Each client reconnects and starts again from a fresh
snapshot, so none goes on with a gap. One queued job on the web server's task sends every waiting message in order,
each to every client, and frees a message's room only after that. An event stream waits at most 1 s for a client to
take a message; a client that stops reading is closed on its own and reconnects, so it can't hold up the others.

ESP-IDF's own heap use is bounded in `sdkconfig.defaults`. Each TCP connection holds at most 4,320 bytes it has
sent but not had acknowledged (3 segments), and Wi-Fi keeps at most 16 frames waiting in each direction. Parallel
requests cost the most: with the defaults, six at once left about 6 KB of heap free, and with the event streams and
WLED busy as well, under 2 KB. With these limits, six parallel requests leave about 32 KB free, six with WLED busy
about 20 KB, and two event streams with WLED busy about 19 KB. The heaviest case measured, two event streams, eight
requests at a time and three page loads together, left 5.6 to 12.7 KB. The train app's first load from an idle board
takes about 0.6 s, against 0.5 s before.

Only boot may allocate: reading settings saved by much older firmware, as one string, takes a block for as long as
the read. After boot, `perf_malloc()` counts every call and logs the first for each holder. The Performance page
shows the count as "Allocations since boot finished", next to who holds the heap, along with the dropped events. It
should read 0. Light heap poisoning is on, so a write past the end of any block is caught when it is freed.

## Status LEDs

| LED | GPIO | Meaning |
|---|---|---|
| LED1 | 19 | Blinks every 2 s while running, fast after a startup error |
| LED2 | 21 | On when joined to Wi-Fi, blinking while joining, double-blinking with the setup access point open |
| LED3 | 22 | On with track power on, slow blink with power off, fast blink in emergency stop, off after 30 s without traffic; flickers on each packet |

## Flash layout

16 MB, from `partitions.csv`: `nvs` (16 KB), `otadata`, `phy_init`, two 4 MB OTA app slots, a 64 KB
`coredump` partition and a 64 KB `village` NVS partition. The rest is unused.

The village layout is one JSON blob of up to about 15 KB, too large for the 16 KB `nvs` beside the Wi-Fi and train
settings, so it has its own partition. A board updated over the air keeps its old partition table until a serial
flash; until then the layout goes in `nvs`, which holds a small village only.
