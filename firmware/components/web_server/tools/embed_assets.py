#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Embed built web apps in the firmware as gzipped C arrays for web_server_assets.

Usage: embed_assets.py <output .c> --mount <url prefix>=<dist dir>... [--extra <url path>=<file>]...

Each mount serves a folder under its prefix, such as / or /station/. Files under /assets/ are served as
immutable. JSON is written without spaces, and everything is gzipped at the highest level zlib has. The output is the same for the same input.
"""

import argparse
import json
import zlib
import mimetypes
import os
import sys

MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.webmanifest': 'application/manifest+json',
}

BYTES_PER_LINE = 16
GZIP_WINDOW = 16 + zlib.MAX_WBITS


def mounted_files(prefix, dist):
    for root, _, names in os.walk(dist):
        for name in names:
            path = os.path.join(root, name)
            yield prefix + os.path.relpath(path, dist).replace(os.sep, '/'), path


def extra_files(entries):
    for entry in entries:
        url, path = entry.split('=', 1)
        yield url, path


def gzipped(data):
    compressor = zlib.compressobj(zlib.Z_BEST_COMPRESSION, zlib.DEFLATED, GZIP_WINDOW, 9)
    return compressor.compress(data) + compressor.flush()


def compact(path, data):
    if not path.endswith('.json'):
        return data
    return json.dumps(json.loads(data), ensure_ascii=False, separators=(',', ':')).encode('utf-8')


def mime_type(url):
    extension = os.path.splitext(url)[1].lower()
    return MIME_TYPES.get(extension) or mimetypes.guess_type(url)[0] or 'application/octet-stream'


def c_array(name, data):
    lines = [f'static const uint8_t {name}[{len(data)}] = {{']
    for start in range(0, len(data), BYTES_PER_LINE):
        lines.append('    ' + ', '.join(f'0x{byte:02x}' for byte in data[start:start + BYTES_PER_LINE]) + ',')
    lines.append('};')
    return lines


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('output')
    parser.add_argument('--mount', action='append', required=True)
    parser.add_argument('--extra', action='append', default=[])
    arguments = parser.parse_args()

    files = list(extra_files(arguments.extra))
    for mount in arguments.mount:
        prefix, dist = mount.split('=', 1)
        if not os.path.isdir(dist) or not os.listdir(dist):
            print(f'embed_assets: {dist} is empty; build the web apps first', file=sys.stderr)
            return 1
        files += mounted_files(prefix, dist)
    files.sort()
    lines = ['#include "web_server.h"', '']
    entries = []
    total = 0
    for index, (url, path) in enumerate(files):
        with open(path, 'rb') as file:
            data = gzipped(compact(path, file.read()))
        total += len(data)
        immutable = 'true' if '/assets/' in url else 'false'
        lines += c_array(f'asset_{index}', data)
        entries.append(f'    {{"{url}", "{mime_type(url)}", asset_{index}, sizeof(asset_{index}), {immutable}}},')

    lines += ['', 'const WebServerAsset web_server_assets[] = {', *entries, '};', '']
    lines += [f'const size_t web_server_asset_count = {len(files)};', '']
    with open(arguments.output, 'w', encoding='utf-8', newline='\n') as output:
        output.write('\n'.join(lines))
    print(f'embed_assets: {len(files)} files, {total} bytes gzipped')
    return 0


if __name__ == '__main__':
    sys.exit(main())
