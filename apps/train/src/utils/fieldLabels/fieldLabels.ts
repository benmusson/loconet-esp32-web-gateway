/* SPDX-License-Identifier: GPL-3.0-or-later */
import fieldPattern from '../fieldPattern'

/** Each setting's name as its row shows it, by field pattern such as `zones.*.sensor`. */
export const FIELD_LABELS: Record<string, string> = {
  zones: 'Places',
  'zones.*.name': 'Name',
  'zones.*.sensor': 'Track spot',
  'zones.*.approach_speed': 'Arrival speed',
  'zones.*.stop_delay_s': 'Wait before stopping',
  'zones.*.timeout_s': 'Time to cross',
  'train.address': 'Train number',
  'train.speed_limit': 'Top speed',
  'train.functions': 'Buttons',
  'train.functions.*.label': 'Label',
  'train.functions.*.number': 'Button on the train',
  'train.functions.*.momentary': 'Hold to use',
  'timetable.dwell_min_s': 'Shortest wait',
  'timetable.dwell_max_s': 'Longest wait',
  'timetable.leisurely_speed': 'Leisurely speed',
  'timetable.regular_speed': 'Regular speed',
  'timetable.express_speed': 'Express speed',
  'timetable.reverse_percent': 'Changing direction',
  'timetable.extra_laps_percent': 'Extra laps',
  'timetable.extra_laps_max': 'Most extra laps',
  'timetable.pace_percent': 'Leisurely or express',
  'schedule.time_zone': 'Time zone',
  'schedule.days.*.start': 'Start',
  'schedule.days.*.stop': 'Stop',
  'wled.address': 'Address',
  'location.latitude': 'Latitude',
  'location.longitude': 'Longitude',
  'moments.dusk.before_sunset_min': 'Before sunset',
  'moments.dusk.gap_s': 'Between buildings',
  'moments.lights_out.time': 'Time',
  'moments.lights_out.gap_s': 'Between buildings',
  'moments.night_life.until': 'Until',
  'moments.night_life.every_min': 'About every',
  'moments.night_life.stay_min': 'Stays lit',
  'moments.house_party.every_min': 'About every',
  'moments.house_party.party_min': 'Lasts',
  buildings: 'Buildings',
  'buildings.*.name': 'Name',
  'buildings.*.lights.first_led': 'First LED',
  'buildings.*.lights.led_count': 'LED count',
  track: 'Track',
  scenery: 'Scenery',
}

/**
 * A setting's name as its row shows it, or its path for a setting with no row.
 * @param path The field's path, such as `zones.2.sensor`.
 */
export default function fieldLabel(path: string): string {
  return FIELD_LABELS[fieldPattern(path)] ?? path
}
