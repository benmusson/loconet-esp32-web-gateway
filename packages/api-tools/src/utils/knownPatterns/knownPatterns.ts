/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The string patterns the C codec checks, by their regular expression, with the api_codec symbol that checks each.
 * A schema with any other pattern fails generation.
 */
export const knownPatterns: Record<string, string> = {
  '^([01][0-9]|2[0-3]):[0-5][0-9]$': 'api_codec_clock_time',
  '^[a-z0-9][a-z0-9-]{0,31}$': 'api_codec_hostname',
  '^[A-Za-z0-9.-]+$': 'api_codec_server_name',
  '^[A-Za-z0-9.:-]*$': 'api_codec_device_address',
}

/**
 * The api_codec symbol that checks a pattern.
 * @param pattern The schema's pattern.
 * @param path Where the pattern is, for the error.
 * @returns The symbol, such as `api_codec_clock_time`.
 * @throws When the codec can't check the pattern.
 */
export default function patternSymbol(pattern: string, path: string): string {
  const symbol = knownPatterns[pattern]
  if (!symbol) {
    throw new Error(
      `${path}: the C codec can't check the pattern ${pattern}; add it to api_codec and knownPatterns`
    )
  }
  return symbol
}
