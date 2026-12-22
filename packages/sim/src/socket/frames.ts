/* SPDX-License-Identifier: GPL-3.0-or-later */

const FINAL_TEXT = 0x81
const FINAL_CLOSE = 0x88
const OPCODE_MASK = 0x0f
const LENGTH_MASK = 0x7f
const MASKED = 0x80
const LENGTH_16 = 126
const LENGTH_64 = 127
const MASK_BYTES = 4

/** A WebSocket frame read from a client: its opcode and unmasked payload. */
export interface Frame {
  opcode: number
  payload: Buffer
}

export const TEXT_OPCODE = 0x1
export const CLOSE_OPCODE = 0x8

function header(first: number, length: number): Buffer {
  if (length < LENGTH_16) return Buffer.from([first, length])
  if (length < 65536) {
    return Buffer.from([first, LENGTH_16, length >> 8, length & 255])
  }
  const long = Buffer.alloc(10)
  long[0] = first
  long[1] = LENGTH_64
  long.writeBigUInt64BE(BigInt(length), 2)
  return long
}

/**
 * An unmasked WebSocket text frame, as a server sends.
 * @param text The frame's payload.
 */
export function textFrame(text: string): Buffer {
  const data = Buffer.from(text)
  return Buffer.concat([header(FINAL_TEXT, data.length), data])
}

/** An empty close frame. */
export const closeFrame = () => Buffer.from([FINAL_CLOSE, 0])

function payloadStart(buffer: Buffer): { length: number; offset: number } {
  const short = buffer[1] & LENGTH_MASK
  if (short === LENGTH_16) {
    return {
      length: buffer.length < 4 ? -1 : buffer.readUInt16BE(2),
      offset: 4,
    }
  }
  if (short === LENGTH_64) {
    const length = buffer.length < 10 ? -1 : Number(buffer.readBigUInt64BE(2))
    return { length, offset: 10 }
  }
  return { length: short, offset: 2 }
}

function readFrame(buffer: Buffer): { frame: Frame; used: number } | null {
  if (buffer.length < 2) return null
  const { length, offset } = payloadStart(buffer)
  if (length < 0) return null
  const masked = (buffer[1] & MASKED) !== 0
  const start = offset + (masked ? MASK_BYTES : 0)
  if (buffer.length < start + length) return null
  const payload = Buffer.from(buffer.subarray(start, start + length))
  if (masked) {
    const mask = buffer.subarray(offset, offset + MASK_BYTES)
    for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i % MASK_BYTES]
  }
  return {
    frame: { opcode: buffer[0] & OPCODE_MASK, payload },
    used: start + length,
  }
}

/**
 * Collects a socket's bytes and returns each complete frame, however the bytes were split.
 * @returns A function taking the next chunk and returning the frames it completes.
 */
export function frameReader(): (chunk: Buffer) => Frame[] {
  let pending = Buffer.alloc(0)
  return (chunk) => {
    pending = Buffer.concat([pending, chunk])
    const frames: Frame[] = []
    for (let read = readFrame(pending); read; read = readFrame(pending)) {
      frames.push(read.frame)
      pending = pending.subarray(read.used)
    }
    return frames
  }
}
