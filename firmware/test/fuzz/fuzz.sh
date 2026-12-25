#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu

here=$(cd "$(dirname "$0")" && pwd)
build=${FUZZ_BUILD:-/tmp/gateway-fuzz}
seconds=${FUZZ_SECONDS:-900}
targets=${FUZZ_TARGETS:-"bodies store saved find"}
forks=${FUZZ_FORKS:-0}

longest() {
    case "$1" in
    bodies) echo 131072 ;;
    store) echo 70000 ;;
    saved) echo 131072 ;;
    *) echo 16384 ;;
    esac
}

CC=clang cmake -S "$here/.." -B "$build" -DGATEWAY_FUZZ=ON >/dev/null
cmake --build "$build" -j >/dev/null

for target in $targets; do
    mkdir -p "$build/corpus/$target" "$build/crashes/$target"
    "$build/fuzz_$target" "$build/corpus/$target" "$here/corpus/$target" \
        -max_total_time="$seconds" -max_len="$(longest "$target")" -timeout=10 -rss_limit_mb=4096 \
        -dict="$here/json.dict" -fork="$forks" -report_slow_units=2 -print_final_stats=1 -artifact_prefix="$build/crashes/$target/" \
        >"$build/$target.log" 2>&1 &
done
wait

for target in $targets; do
    rm -rf "$build/merged/$target"
    mkdir -p "$build/merged/$target"
    "$build/fuzz_$target" -merge=1 "$build/merged/$target" "$here/corpus/$target" "$build/corpus/$target" \
        -max_len="$(longest "$target")" >/dev/null 2>&1
    rm -f "$here/corpus/$target"/*
    cp "$build/merged/$target"/* "$here/corpus/$target/"
    tail -n 12 "$build/$target.log"
    ls "$build/crashes/$target"
done
