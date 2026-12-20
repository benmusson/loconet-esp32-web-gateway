import type { Power, PowerState, Sensor, Slot, Status, Switch, Throttle, ThrottleUpdate } from './types'

export class ApiError extends Error {
  status: number
  body: Record<string, unknown>

  constructor(status: number, message: string, body: Record<string, unknown>) {
    super(message)
    this.status = status
    this.body = body
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (res.status === 204) return undefined as T

  const text = await res.text()
  let data: Record<string, unknown> = {}
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    data = { error: text }
  }
  if (!res.ok) {
    throw new ApiError(res.status, String(data.error ?? `${res.status} ${res.statusText}`), data)
  }
  return data as T
}

export const api = {
  status: () => request<Status>('GET', '/api/status'),

  power: () => request<Power>('GET', '/api/power'),
  setPower: (state: Exclude<PowerState, 'unknown'>) => request<{ state: string }>('PUT', '/api/power', { state }),

  slots: () => request<Slot[]>('GET', '/api/slots'),
  refreshSlots: () => request<{ requested: number }>('POST', '/api/slots/refresh'),

  switches: () => request<Switch[]>('GET', '/api/switches'),
  setSwitch: (address: number, position: Switch['position']) =>
    request<Switch>('POST', `/api/switches/${address}`, { position }),

  sensors: () => request<Sensor[]>('GET', '/api/sensors'),

  throttles: () => request<Throttle[]>('GET', '/api/throttles'),
  acquire: (address: number, steal = false) => request<Throttle>('POST', '/api/throttles', { address, steal }),
  updateThrottle: (address: number, update: ThrottleUpdate) =>
    request<Throttle>('PATCH', `/api/throttles/${address}`, update),
  release: (address: number) => request<void>('DELETE', `/api/throttles/${address}`),

  wifi: () => request<{ ssid: string; hostname: string }>('GET', '/api/config/wifi'),
  setWifi: (config: { ssid: string; password?: string; hostname?: string }) =>
    request<{ saved: boolean }>('PUT', '/api/config/wifi', config),

  reboot: () => request<{ restarting: boolean }>('POST', '/api/system/reboot'),
  log: async () => {
    const res = await fetch('/api/system/log')
    if (!res.ok) throw new ApiError(res.status, `${res.status} ${res.statusText}`, {})
    return res.text()
  },
  deleteCoredump: () => request<void>('DELETE', '/api/system/coredump'),

  /** Upload a firmware image; reports progress 0..1. */
  uploadFirmware: (file: File, onProgress: (fraction: number) => void) =>
    new Promise<{ bytes: number; partition: string }>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', '/api/system/ota')
      xhr.setRequestHeader('Content-Type', 'application/octet-stream')
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
      xhr.onload = () => {
        let body: Record<string, unknown> = {}
        try {
          body = JSON.parse(xhr.responseText)
        } catch {
          /* not JSON */
        }
        if (xhr.status >= 200 && xhr.status < 300) resolve(body as { bytes: number; partition: string })
        else reject(new ApiError(xhr.status, String(body.error ?? xhr.statusText), body))
      }
      xhr.onerror = () => reject(new ApiError(0, 'Upload failed: connection lost', {}))
      xhr.send(file)
    }),
}

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.message
  if (e instanceof Error) return e.message
  return String(e)
}
