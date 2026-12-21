/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * Save text as a file through the browser's download.
 * @param name The file name to suggest.
 * @param text The file's contents.
 * @param type The file's MIME type.
 */
export default function saveFile(name: string, text: string, type: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type }))
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}
