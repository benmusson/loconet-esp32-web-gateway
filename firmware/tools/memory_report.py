# SPDX-License-Identifier: GPL-3.0-or-later
"""Condense a build's static memory into generated/memory.json for the station's Performance page.

Run from an ESP-IDF shell after `idf.py build`: python firmware/tools/memory_report.py firmware generated/memory.json
"""

import json
import subprocess
import sys
from pathlib import Path

ARCHIVE_LIMIT = 12
SYMBOL_LIMIT = 16
DRAM_START = 0x3FFAE000
DRAM_END = 0x40000000


def idf_size(project: Path, *arguments: str) -> dict:
    output = project / "build" / "memory_report.json"
    subprocess.run(
        ["idf.py", "-C", str(project), *arguments, "--format", "json2", "--output-file", str(output)],
        check=True,
        stdout=subprocess.DEVNULL,
    )
    report = json.loads(output.read_text())
    output.unlink()
    return report


def section(archive: dict, memory: str, name: str) -> int:
    return archive["memory_types"].get(memory, {}).get("sections", {}).get(name, {}).get("size", 0)


def region(layout: list, name: str) -> dict:
    found = next(entry for entry in layout if entry["name"] == name)
    return {"total": found["total"], "used": found["used"]}


def archives(components: dict) -> list:
    rows = [
        {
            "name": name.removeprefix("lib").removesuffix(".a"),
            "data": section(archive, "DRAM", ".data"),
            "bss": section(archive, "DRAM", ".bss"),
            "iram": section(archive, "IRAM", ".text"),
        }
        for name, archive in components.items()
    ]
    rows = [row for row in rows if row["data"] + row["bss"] + row["iram"] > 0]
    rows.sort(key=lambda row: (row["data"] + row["bss"], row["iram"]), reverse=True)
    shown, rest = rows[:ARCHIVE_LIMIT], rows[ARCHIVE_LIMIT:]
    other = {key: sum(row[key] for row in rest) for key in ("data", "bss", "iram")}
    return shown + [{"name": "other", **other}] if rest else shown


def symbols(elf: Path) -> list:
    listing = subprocess.run(
        ["xtensa-esp32-elf-nm", "-S", "--size-sort", "-r", str(elf)], check=True, capture_output=True, text=True
    ).stdout
    found = []
    for line in listing.splitlines():
        parts = line.split()
        if len(parts) != 4 or parts[2] not in "bBdD":
            continue
        address, size, _, name = parts
        if DRAM_START <= int(address, 16) < DRAM_END:
            found.append({"name": name, "size": int(size, 16)})
        if len(found) == SYMBOL_LIMIT:
            break
    return found


def main(project: Path, output: Path) -> None:
    layout = idf_size(project, "size")["layout"]
    elf = next((project / "build").glob("*.elf"))
    report = {
        "dram": region(layout, "DRAM"),
        "iram": region(layout, "IRAM"),
        "archives": archives(idf_size(project, "size-components")),
        "symbols": symbols(elf),
    }
    output.write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
