export interface TrackPoint {
  x: number
  y: number
  angle: number
}

export const TRACK = {
  width: 360,
  height: 220,
  centerX: 180,
  centerY: 110,
  straight: 150,
  radius: 70,
} as const

const arc = Math.PI * TRACK.radius
const perimeter = 2 * TRACK.straight + 2 * arc

function degrees(radians: number): number {
  return (radians * 180) / Math.PI
}

/**
 * A point on the oval track at a fraction of the way round, with the direction of travel in
 * degrees. The train starts at the left end of the top straight and runs clockwise.
 * @param fraction 0 to 1; values outside wrap around.
 */
export default function trackPoint(fraction: number): TrackPoint {
  const { centerX, centerY, straight, radius } = TRACK
  const half = straight / 2
  let distance = (((fraction % 1) + 1) % 1) * perimeter
  if (distance < straight) {
    return { x: centerX - half + distance, y: centerY - radius, angle: 0 }
  }
  distance -= straight
  if (distance < arc) {
    const theta = -Math.PI / 2 + distance / radius
    return {
      x: centerX + half + radius * Math.cos(theta),
      y: centerY + radius * Math.sin(theta),
      angle: degrees(theta) + 90,
    }
  }
  distance -= arc
  if (distance < straight) {
    return { x: centerX + half - distance, y: centerY + radius, angle: 180 }
  }
  distance -= straight
  const theta = Math.PI / 2 + distance / radius
  return {
    x: centerX - half + radius * Math.cos(theta),
    y: centerY + radius * Math.sin(theta),
    angle: degrees(theta) + 90,
  }
}
