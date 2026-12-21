# Command Station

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

