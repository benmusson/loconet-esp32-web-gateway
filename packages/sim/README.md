# Simulated gateway

A gateway with no hardware. It answers every route of the API, checking path parameters and bodies against the
schemas as the firmware does, sends the live WebSocket, and runs the firmware's train logic (timetable, estimates,
stall timeouts and the schedule) on a loop of eight zones. It also serves the apps built by `npm run generate`.

```powershell
npm start -w @loconet-web-gateway/sim -- --fresh
$env:GATEWAY = "http://localhost:5300"
npm run dev -w @loconet-web-gateway/train
```

| Flag | Effect |
|---|---|
| `--fresh` | Never set up, so the schema's default settings are in use |
| `--unknown` | The gateway doesn't know where the train is; starting the timetable finds it |
| `--stalled` | The train starts stalled in the timetable |
| `--stall-soon` | The train stops making progress after a few zones, so it stalls |
| `--no-functions` | The train has no buttons, not even the lights |
| `--extra-buttons` | Two more buttons beside the lights, as another loco might have |
| `--busy` | Sensor reports from other devices four times a second |
| `--fast` | Shorter zones and waits of 4 to 10 s, so trips come quickly |

`npm test -w @loconet-web-gateway/sim` checks every response and event the simulator sends against the API
schemas.
