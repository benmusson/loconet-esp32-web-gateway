export interface TrackPoint {
  x: number
  y: number
  angle: number
}

export interface TrackGeometry {
  width: number
  height: number
  centerX: number
  centerY: number
  straight: number
  radius: number
  vertical: boolean
}

export const LANDSCAPE: TrackGeometry = {
  width: 590,
  height: 350,
  centerX: 357,
  centerY: 150,
  straight: 214,
  radius: 58,
  vertical: false,
}

export const PORTRAIT: TrackGeometry = {
  width: 340,
  height: 500,
  centerX: 170,
  centerY: 250,
  straight: 200,
  radius: 70,
  vertical: true,
}

export const TRACK = LANDSCAPE

/**
 * The length of the track all the way round, in drawing units.
 * @param geometry The track's shape.
 */
export function trackLength(geometry: TrackGeometry): number {
  return 2 * geometry.straight + 2 * Math.PI * geometry.radius
}

export const TRACK_LENGTH = trackLength(LANDSCAPE)

function degrees(radians: number): number {
  return (radians * 180) / Math.PI
}

function along(distance: number, straight: number, radius: number): TrackPoint {
  const half = straight / 2
  const arc = Math.PI * radius
  if (distance < straight) return { x: distance - half, y: -radius, angle: 0 }
  let rest = distance - straight
  if (rest < arc) {
    const theta = -Math.PI / 2 + rest / radius
    return {
      x: half + radius * Math.cos(theta),
      y: radius * Math.sin(theta),
      angle: degrees(theta) + 90,
    }
  }
  rest -= arc
  if (rest < straight) return { x: half - rest, y: radius, angle: 180 }
  rest -= straight
  const theta = Math.PI / 2 + rest / radius
  return {
    x: -half + radius * Math.cos(theta),
    y: radius * Math.sin(theta),
    angle: degrees(theta) + 90,
  }
}

/**
 * A point on the oval track at a fraction of the way round, with the direction of travel in
 * degrees; the train runs clockwise. A wide track starts at the left end of its top straight; a
 * tall one is the same loop turned a quarter turn, starting at the top of its right straight.
 * @param fraction 0 to 1; values outside wrap around.
 * @param geometry The track's shape; wide unless given.
 */
export default function trackPoint(
  fraction: number,
  geometry: TrackGeometry = LANDSCAPE
): TrackPoint {
  const { centerX, centerY, straight, radius, vertical } = geometry
  const distance = (((fraction % 1) + 1) % 1) * trackLength(geometry)
  const local = along(distance, straight, radius)
  if (!vertical) {
    return { x: centerX + local.x, y: centerY + local.y, angle: local.angle }
  }
  return {
    x: centerX - local.y,
    y: centerY + local.x,
    angle: (local.angle + 90) % 360,
  }
}
