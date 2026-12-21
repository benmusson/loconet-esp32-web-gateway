/* SPDX-License-Identifier: GPL-3.0-or-later */
import { GatewayError, responseError } from './request'

/**
 * Upload a firmware image as the raw request body, reporting progress as it goes.
 * @param file The `.bin` app image.
 * @param onProgress Called with the fraction sent, 0..1.
 * @throws GatewayError when the gateway rejects the image or the connection drops.
 */
export default function uploadFirmware(
  file: File,
  onProgress: (fraction: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const upload = new XMLHttpRequest()
    upload.open('POST', '/api/system/firmware')
    upload.setRequestHeader('Content-Type', 'application/octet-stream')
    upload.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total)
    }
    upload.onload = () => {
      if (upload.status >= 200 && upload.status < 300) resolve()
      else
        reject(
          responseError(upload.status, upload.statusText, upload.responseText)
        )
    }
    upload.onerror = () =>
      reject(new GatewayError('The upload was interrupted.', 0, null))
    upload.send(file)
  })
}
