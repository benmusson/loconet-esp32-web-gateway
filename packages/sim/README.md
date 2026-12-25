# Simulated gateway

A gateway with no hardware. It answers every route of the API, checking path parameters and bodies against the
schemas as the firmware does, sends the live WebSocket, and runs the firmware's train logic (timetable, estimates,
stall timeouts, the schedule and learning the track) on a loop of eight detector sections, numbered 1 to 8 like the
zones. Each section reports occupied as the front of the train enters it and clear once the last car has left. It also serves the apps built by `npm run generate`.

```powershell
npm start -w @loconet-web-gateway/sim -- --fresh
$env:GATEWAY = "http://localhost:5300"
npm run dev -w @loconet-web-gateway/train
```

| Flag | Effect |
|---|---|
| `--fresh` | Never set up, so the schema's default settings are in use: two stations on a loop of twelve sections |
| `--unknown` | The gateway doesn't know where the train is; starting the timetable finds it |
| `--stalled` | The train starts stalled in the timetable |
| `--stall-soon` | The train stops making progress after a few zones, so it stalls |
| `--no-functions` | The train has no buttons, not even the lights |
| `--extra-buttons` | Two more buttons beside the lights, as another loco might have |
| `--busy` | Sensor reports from other devices four times a second |
| `--fast` | Shorter zones and waits of 4 to 10 s, so trips come quickly |

## Village lights

The simulator also runs a stand-in WLED 0.14.0 board on port 5301 (`WLED_PORT` changes it): 224 RGBW LEDs and up
to 32 segments, with `/json/info`, `/json/eff`, `/json/state` and the `/ws` WebSocket. Like WLED, it ignores a
WebSocket message longer than 1428 bytes. Open http://localhost:5301 to watch the LEDs; segments of seven LEDs are
drawn as houses, a centre LED in a ring of six.

The simulated gateway starts with a saved village layout, its scenery not yet saved so the app lays out its own, and
keeps whatever layout, track and scenery the app saves. The layout is the app's own village round the eight zones, six of its
buildings with seven LEDs each, and connects to the stand-in board. With `--fresh` no layout is saved, so the app draws
its own, and the lights start disabled, as on a new gateway.

`npm test -w @loconet-web-gateway/sim` checks every response and event the simulator sends against the API
schemas.
