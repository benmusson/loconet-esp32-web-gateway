/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface TimeZoneOption {
  label: string
  posix: string
  ianaZones: string[]
}

const us = ',M3.2.0,M11.1.0'
const eu = ',M3.5.0'

/**
 * Common regions and their POSIX TZ strings, with the IANA zones that map to each.
 */
export const TIME_ZONES: TimeZoneOption[] = [
  {
    label: 'US Eastern',
    posix: `EST5EDT${us}`,
    ianaZones: [
      'America/New_York',
      'America/Detroit',
      'America/Toronto',
      'America/Indiana/Indianapolis',
      'America/Kentucky/Louisville',
    ],
  },
  {
    label: 'US Central',
    posix: `CST6CDT${us}`,
    ianaZones: ['America/Chicago', 'America/Winnipeg', 'America/Menominee'],
  },
  {
    label: 'US Mountain',
    posix: `MST7MDT${us}`,
    ianaZones: ['America/Denver', 'America/Edmonton', 'America/Boise'],
  },
  { label: 'Arizona', posix: 'MST7', ianaZones: ['America/Phoenix'] },
  {
    label: 'US Pacific',
    posix: `PST8PDT${us}`,
    ianaZones: ['America/Los_Angeles', 'America/Vancouver'],
  },
  {
    label: 'Alaska',
    posix: `AKST9AKDT${us}`,
    ianaZones: ['America/Anchorage'],
  },
  { label: 'Hawaii', posix: 'HST10', ianaZones: ['Pacific/Honolulu'] },
  { label: 'Atlantic', posix: `AST4ADT${us}`, ianaZones: ['America/Halifax'] },
  {
    label: 'Newfoundland',
    posix: `NST3:30NDT${us}`,
    ianaZones: ['America/St_Johns'],
  },
  {
    label: 'UK, Ireland, Portugal',
    posix: `GMT0BST${eu}/1,M10.5.0`,
    ianaZones: ['Europe/London', 'Europe/Dublin', 'Europe/Lisbon'],
  },
  {
    label: 'Central Europe',
    posix: `CET-1CEST${eu},M10.5.0/3`,
    ianaZones: [
      'Europe/Amsterdam',
      'Europe/Berlin',
      'Europe/Brussels',
      'Europe/Copenhagen',
      'Europe/Madrid',
      'Europe/Oslo',
      'Europe/Paris',
      'Europe/Prague',
      'Europe/Rome',
      'Europe/Stockholm',
      'Europe/Vienna',
      'Europe/Warsaw',
      'Europe/Zurich',
    ],
  },
  {
    label: 'Eastern Europe',
    posix: `EET-2EEST${eu}/3,M10.5.0/4`,
    ianaZones: [
      'Europe/Athens',
      'Europe/Bucharest',
      'Europe/Helsinki',
      'Europe/Kyiv',
      'Europe/Riga',
      'Europe/Sofia',
      'Europe/Tallinn',
      'Europe/Vilnius',
    ],
  },
  {
    label: 'India',
    posix: 'IST-5:30',
    ianaZones: ['Asia/Kolkata', 'Asia/Calcutta'],
  },
  {
    label: 'China, Singapore, Perth',
    posix: 'CST-8',
    ianaZones: [
      'Asia/Shanghai',
      'Asia/Singapore',
      'Asia/Hong_Kong',
      'Asia/Taipei',
      'Australia/Perth',
    ],
  },
  {
    label: 'Japan, Korea',
    posix: 'JST-9',
    ianaZones: ['Asia/Tokyo', 'Asia/Seoul'],
  },
  {
    label: 'Sydney, Melbourne',
    posix: 'AEST-10AEDT,M10.1.0,M4.1.0/3',
    ianaZones: [
      'Australia/Sydney',
      'Australia/Melbourne',
      'Australia/Canberra',
      'Australia/Hobart',
    ],
  },
  { label: 'Brisbane', posix: 'AEST-10', ianaZones: ['Australia/Brisbane'] },
  {
    label: 'Adelaide',
    posix: 'ACST-9:30ACDT,M10.1.0,M4.1.0/3',
    ianaZones: ['Australia/Adelaide'],
  },
  {
    label: 'New Zealand',
    posix: 'NZST-12NZDT,M9.5.0,M4.1.0/3',
    ianaZones: ['Pacific/Auckland'],
  },
  { label: 'UTC', posix: 'UTC0', ianaZones: ['UTC', 'Etc/UTC'] },
]

/**
 * The POSIX TZ string for an IANA time zone, such as the browser's, or UTC when the zone is not
 * in the list.
 * @param ianaZone An IANA zone name such as `America/Chicago`.
 */
export default function timeZoneForIana(ianaZone: string): string {
  const match = TIME_ZONES.find((option) => option.ianaZones.includes(ianaZone))
  return match?.posix ?? 'UTC0'
}
