/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Generated from packages/api/src by npm run generate. Do not edit. */
/* Input sha256: 51ad7a4b7e5a6c481b26adb71bb6f411161ea13e5d475f580f92c7b73b3535a2 */

import { array, boolean, integer, literal, nullValue, object, string, union } from '@loconet-web-gateway/api-tools/rules'
import type { LightsConfig, VillageLights } from '../../packages/api/src/schemas'

const r0 = integer({"minimum":0,"maximum":9999,"default":2})
const r1 = integer({"minimum":0,"maximum":126,"default":80})
const r2 = integer({"minimum":0,"maximum":28})
const r3 = string({"minLength":1,"maxLength":15})
const r4 = boolean({"default":false})
const r5 = object({}, { "number": r2, "label": r3, "momentary": r4, "lights": r4 }, ["number","label","momentary","lights"])
const r6 = array({"maxItems":8}, r5)
const r7 = object({}, { "address": r0, "speed_limit": r1, "functions": r6 }, ["address","speed_limit","functions"])
const r8 = string({"minLength":1,"maxLength":23})
const r9 = integer({"minimum":1,"maximum":2048})
const r10 = integer({"minimum":0,"maximum":126,"default":20})
const r11 = integer({"minimum":0,"maximum":600,"default":3})
const r12 = integer({"minimum":5,"maximum":600,"default":30})
const r13 = object({}, { "name": r8, "sensor": r9, "station": r4, "approach_speed": r10, "stop_delay_s": r11, "timeout_s": r12 }, ["name","sensor","station","approach_speed","stop_delay_s","timeout_s"])
const r14 = array({"minItems":1,"maxItems":16}, r13)
const r15 = integer({"minimum":1,"maximum":126,"default":40})
const r16 = integer({"minimum":1,"maximum":126,"default":25})
const r17 = integer({"minimum":1,"maximum":126,"default":60})
const r18 = integer({"minimum":0,"maximum":3600,"default":15})
const r19 = integer({"minimum":0,"maximum":3600,"default":45})
const r20 = integer({"minimum":0,"maximum":100,"default":30})
const r21 = integer({"minimum":0,"maximum":100,"default":25})
const r22 = integer({"minimum":1,"maximum":3,"default":2})
const r23 = integer({"minimum":0,"maximum":100,"default":50})
const r24 = object({}, { "regular_speed": r15, "leisurely_speed": r16, "express_speed": r17, "dwell_min_s": r18, "dwell_max_s": r19, "reverse_percent": r20, "extra_laps_percent": r21, "extra_laps_max": r22, "pace_percent": r23 }, ["regular_speed","leisurely_speed","express_speed","dwell_min_s","dwell_max_s","reverse_percent","extra_laps_percent","extra_laps_max","pace_percent"])
const r25 = boolean({"default":true})
const r26 = string({"minLength":5,"maxLength":5,"pattern":"^([01][0-9]|2[0-3]):[0-5][0-9]$","default":"17:00"})
const r27 = string({"minLength":5,"maxLength":5,"pattern":"^([01][0-9]|2[0-3]):[0-5][0-9]$","default":"21:00"})
const r28 = object({}, { "enabled": r25, "start": r26, "stop": r27 }, ["enabled","start","stop"])
const r29 = array({"minItems":7,"maxItems":7}, r28)
const r30 = string({"minLength":1,"maxLength":47,"default":"UTC0"})
const r31 = object({}, { "enabled": r4, "days": r29, "time_zone": r30 }, ["enabled","days","time_zone"])
const r32 = object({}, { "train": r7, "zones": r14, "timetable": r24, "schedule": r31 }, ["train","zones","timetable","schedule"])
const r33 = string({"maxLength":63,"pattern":"^[A-Za-z0-9.:-]*$","default":""})
const r34 = object({}, { "enabled": r4, "address": r33 }, ["enabled","address"])
const r35 = string({"maxLength":47,"default":""})
const r36 = integer({"minimum":-9000,"maximum":9000})
const r37 = integer({"minimum":-18000,"maximum":18000})
const r38 = object({}, { "name": r35, "latitude": r36, "longitude": r37 }, ["name","latitude","longitude"])
const r39 = nullValue({})
const r40 = union({}, [r38, r39])
const r41 = integer({"minimum":0,"maximum":120,"default":20})
const r42 = integer({"minimum":1,"maximum":600,"default":30})
const r43 = object({}, { "enabled": r25, "before_sunset_min": r41, "gap_s": r42, "weather": r4 }, ["enabled","before_sunset_min","gap_s","weather"])
const r44 = string({"minLength":5,"maxLength":5,"pattern":"^([01][0-9]|2[0-3]):[0-5][0-9]$","default":"23:00"})
const r45 = integer({"minimum":1,"maximum":600,"default":45})
const r46 = object({}, { "enabled": r25, "time": r44, "gap_s": r45 }, ["enabled","time","gap_s"])
const r47 = string({"minLength":5,"maxLength":5,"pattern":"^([01][0-9]|2[0-3]):[0-5][0-9]$","default":"06:30"})
const r48 = integer({"minimum":5,"maximum":240,"default":30})
const r49 = integer({"minimum":1,"maximum":30,"default":4})
const r50 = object({}, { "enabled": r25, "until": r47, "every_min": r48, "stay_min": r49 }, ["enabled","until","every_min","stay_min"])
const r51 = integer({"minimum":10,"maximum":480,"default":90})
const r52 = integer({"minimum":1,"maximum":30,"default":3})
const r53 = object({}, { "enabled": r4, "every_min": r51, "party_min": r52 }, ["enabled","every_min","party_min"])
const r54 = object({}, { "dusk": r43, "lights_out": r46, "night_life": r50, "house_party": r53 }, ["dusk","lights_out","night_life","house_party"])
const r55 = object({}, { "wled": r34, "location": r40, "moments": r54 }, ["wled","location","moments"])
const r56 = integer({"minimum":1,"maximum":65535})
const r57 = literal({"const":"shop"})
const r58 = literal({"const":"timbered"})
const r59 = literal({"const":"terrace"})
const r60 = literal({"const":"cottage"})
const r61 = literal({"const":"townhouse"})
const r62 = literal({"const":"inn"})
const r63 = literal({"const":"church"})
const r64 = literal({"const":"bakery"})
const r65 = literal({"const":"toyshop"})
const r66 = literal({"const":"tower"})
const r67 = union({}, [r57, r58, r59, r60, r61, r62, r63, r64, r65, r66])
const r68 = integer({"minimum":0,"maximum":800})
const r69 = integer({"minimum":0,"maximum":340})
const r70 = string({"maxLength":23,"default":""})
const r71 = integer({"minimum":0,"maximum":1499})
const r72 = integer({"minimum":1,"maximum":32,"default":7})
const r73 = integer({"minimum":0,"maximum":255})
const r74 = array({"minItems":3,"maxItems":4}, r73)
const r75 = integer({"minimum":1,"maximum":255,"default":192})
const r76 = string({"minLength":1,"maxLength":31,"default":"Candle Multi"})
const r77 = object({}, { "color": r74, "brightness": r75, "effect": r76 }, ["color","brightness","effect"])
const r78 = string({"minLength":5,"maxLength":5,"pattern":"^([01][0-9]|2[0-3]):[0-5][0-9]$"})
const r79 = union({}, [r78, r39])
const r80 = object({}, { "on": r79, "off": r79 }, ["on","off"])
const r81 = object({}, { "first_led": r71, "led_count": r72, "look": r77, "schedule": r80 }, ["first_led","led_count","look","schedule"])
const r82 = union({}, [r81, r39])
const r83 = object({}, { "id": r56, "style": r67, "x": r68, "y": r69, "name": r70, "mirror": r4, "lights": r82 }, ["id","style","x","y","name","mirror","lights"])
const r84 = array({"maxItems":64}, r83)
const r85 = literal({"const":"straight"})
const r86 = literal({"const":"curve"})
const r87 = literal({"const":"flex"})
const r88 = union({}, [r85, r86, r87])
const r89 = integer({"minimum":0,"maximum":800,"default":0})
const r90 = integer({"minimum":0,"maximum":340,"default":0})
const r91 = integer({"minimum":0,"maximum":359,"default":0})
const r92 = integer({"minimum":0,"maximum":2000,"default":0})
const r93 = integer({"minimum":-360,"maximum":360,"default":0})
const r94 = object({}, { "kind": r88, "x": r89, "y": r90, "heading": r91, "length": r92, "radius": r92, "turn": r93, "end_x": r89, "end_y": r90, "end_heading": r91, "start_handle": r89, "end_handle": r89 }, ["kind","x","y","heading","length","radius","turn","end_x","end_y","end_heading","start_handle","end_handle"])
const r95 = array({"maxItems":64}, r94)
const r96 = integer({"minimum":0,"maximum":9999})
const r97 = object({}, { "sensor": r9, "start": r96 }, ["sensor","start"])
const r98 = array({"maxItems":16}, r97)
const r99 = object({}, { "pieces": r95, "zones": r98 }, ["pieces","zones"])
const r100 = literal({"const":"tree"})
const r101 = literal({"const":"lamp"})
const r102 = literal({"const":"carriage"})
const r103 = literal({"const":"christmasTree"})
const r104 = literal({"const":"carolers"})
const r105 = union({}, [r100, r101, r102, r103, r104])
const r106 = integer({"minimum":50,"maximum":150,"default":100})
const r107 = integer({"minimum":0,"maximum":11,"default":0})
const r108 = object({}, { "kind": r105, "x": r68, "y": r69, "size": r106, "tint": r107, "mirror": r4 }, ["kind","x","y","size","tint","mirror"])
const r109 = array({"maxItems":160}, r108)
const r110 = object({}, { "buildings": r84, "track": r99, "scenery": r109, "scenery_saved": r4 }, ["buildings","track","scenery","scenery_saved"])
const r111 = string({"minLength":1,"maxLength":63,"pattern":"^[A-Za-z0-9.-]+$","default":"pool.ntp.org"})
const r112 = object({}, { "network": r25, "server": r111 }, ["network","server"])
const r113 = string({"minLength":1,"maxLength":32})
const r114 = string({"maxLength":64})
const r115 = string({"maxLength":32,"pattern":"^[a-z0-9][a-z0-9-]{0,31}$"})
const r116 = object({}, { "ssid": r113, "password": r114, "hostname": r115 }, ["ssid"])

/** The rules of the API schemas the apps check values against, by schema name. */
export const rules = {
  TrainConfig: r32,
  TrainZone: r13,
  TrainTimetable: r24,
  TrainLoco: r7,
  TrainFunction: r5,
  LightsConfig: r55,
  LightsDusk: r43,
  LightsOut: r46,
  LightsNightLife: r50,
  LightsHouseParty: r53,
  LightsLocation: r38,
  VillageConfig: r110,
  VillageBuilding: r83,
  VillageLights: r81,
  TimeSettings: r112,
  NetworkUpdate: r116,
}

/** The default value of each schema the apps start new values from. */
export const defaults = {
  LightsConfig: {"wled":{"enabled":false,"address":""},"location":null,"moments":{"dusk":{"enabled":true,"before_sunset_min":20,"gap_s":30,"weather":false},"lights_out":{"enabled":true,"time":"23:00","gap_s":45},"night_life":{"enabled":true,"until":"06:30","every_min":30,"stay_min":4},"house_party":{"enabled":false,"every_min":90,"party_min":3}}} as LightsConfig,
  VillageLights: {"first_led":0,"led_count":7,"look":{"color":[255,146,39,0],"brightness":192,"effect":"Candle Multi"},"schedule":{"on":null,"off":null}} as VillageLights,
}
