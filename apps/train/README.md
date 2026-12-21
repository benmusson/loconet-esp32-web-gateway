# Christmas Train

The app at `/` runs one train around a loop divided into zones, each with a block detector that reports through
OPC_INPUT_REP. The zones are passed in order. The gateway runs the train itself, so it keeps going with no phone
or browser open.

## What the gateway does

- Timetable: trips between stations, each with its own direction, pace (leisurely, regular or express) and
  sometimes extra laps past the destination, and a varied wait at each station. The next four trips, with
  departure and arrival estimates from the zone times, are in the train status.
- Finish at the next station: the train skips any laps left, runs on to the next station, parks there and turns
  its lights off. The schedule's stop time finishes the same way.
- Stall detection: if the train doesn't cross its zone within the zone's timeout, scaled up for slower speeds,
  the gateway stops it and says where. If track power goes off, it stops the train and says so instead. If it
  doesn't know where the train is, it runs forward at leisurely speed until a zone reports it.
- Schedule: on each enabled day of the week, the timetable starts at the start time and finishes at the next
  station at the stop time, in the configured time zone. A stop time before the start time is after midnight.
- Clock: set by a network time server (pool.ntp.org unless changed, or off), or by hand from a phone when the
  gateway has no internet.
- Statistics: crossing times per zone, scaled to regular speed, kept on the gateway.
- Driving by hand ends the timetable; stall detection stays on while the train moves. The train's buttons alone
  leave the timetable running.

## The app

Home shows the village at night with the train moving between its stations, the status in plain words, a
departure board, Start the train, Finish at the next station and the train's buttons. Drive opens a screen with a
throttle lever, Backward and Forward, the train's buttons and a big Stop. Setup learns the track spots on a first
lap, so nobody types sensor numbers. Settings also has a test lap that checks every track spot, and a backup to
download and restore.

Zones, the loco address, speeds, buttons, the timetable and the schedule are kept on the gateway
(`PUT /api/train/settings`). A firmware update keeps them: settings saved by an older version are converted to
the new shape, and a value the old version didn't have takes its default.

## Load benchmark

```powershell
npm run bench -w @loconet-web-gateway/train -- http://loconet-gw.local --runs 7
```

It loads the app from a gateway in WebKit at iPhone size and in Chromium, each run in a new profile and then
again from its cache, and prints the median, minimum and maximum of each step from the name lookup to the train
on the map.
