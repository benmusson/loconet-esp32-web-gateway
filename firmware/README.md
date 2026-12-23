# Firmware

The ESP-IDF project. `main/` wires the gateway together and answers the API. `components/` holds the LocoNet
state, the train, the mapping to API types, and parts any ESP32 web project can use: `web_server`, `api_codec`,
`wifi_manager`, `ota_update`, `log_ring`, `crash_dump`, `device` and `network_time`. `test/` holds the host tests
and the API contract fixtures.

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
