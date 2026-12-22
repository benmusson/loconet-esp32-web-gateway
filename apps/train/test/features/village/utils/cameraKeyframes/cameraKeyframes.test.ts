/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import cameraKeyframes, {
  FITTED,
  followPose,
  poseTransform,
} from '../../../../../src/features/village/utils/cameraKeyframes'

const rig = {
  screenWidth: 400,
  scale: 0.5,
  view: { x: 0, y: 0 },
  zoom: 2,
  centerX: 200,
  lowestX: -600,
  highestX: 0,
  y: -100,
}

describe('cameraKeyframes', () => {
  it('writes a pose as a transform from the top left', () => {
    expect(poseTransform({ x: 1, y: -2.25, zoom: 2 })).toBe(
      'translate(1.0px, -2.3px) scale(2.000)'
    )
  })
  it('keeps the middle of the train in the middle of the screen', () => {
    const pose = followPose(0.02, rig, DEFAULT_TRACK_GEOMETRY)
    expect(pose.zoom).toBe(2)
    expect(pose.y).toBe(-100)
    expect(pose.x).toBeLessThan(0)
    expect(pose.x).toBeGreaterThan(-600)
  })
  it('stops panning at the ends of the layout', () => {
    const left = DEFAULT_TRACK_GEOMETRY.points.reduce(
      (best, point, index, all) => (point.x < all[best].x ? index : best),
      0
    )
    const pose = followPose(
      left / DEFAULT_TRACK_GEOMETRY.points.length,
      rig,
      DEFAULT_TRACK_GEOMETRY
    )
    expect(pose.x).toBe(0)
  })
  it('sets off from where the camera is and settles on the train', () => {
    const path = Array.from({ length: 21 }, (_, step) => ({
      ms: step * 100,
      fraction: step * 0.002,
    }))
    const { frames, duration } = cameraKeyframes(
      path,
      rig,
      FITTED,
      DEFAULT_TRACK_GEOMETRY
    )
    expect(duration).toBe(2_000)
    expect(frames[0].transform).toBe(poseTransform(FITTED))
    expect(frames[frames.length - 1].transform).toBe(
      poseTransform(followPose(0.04, rig, DEFAULT_TRACK_GEOMETRY))
    )
    expect(frames.map(({ offset }) => offset)).toEqual(
      path.map(({ ms }) => ms / 2_000)
    )
  })
  it('takes most of a second to settle on a train standing still', () => {
    const { frames, duration } = cameraKeyframes(
      [{ ms: 0, fraction: 0 }],
      rig,
      FITTED,
      DEFAULT_TRACK_GEOMETRY
    )
    expect(duration).toBe(900)
    expect(frames).toHaveLength(3)
    expect(frames[2].transform).toBe(
      poseTransform(followPose(0, rig, DEFAULT_TRACK_GEOMETRY))
    )
  })
})
