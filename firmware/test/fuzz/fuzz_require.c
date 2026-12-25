/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>

#include "fuzz.h"

void fuzz_require(const int passed, const char *const expression, const char *const file, const int line) {
    if (passed) return;
    fprintf(stderr, "%s:%d: %s\n", file, line, expression);
    abort();
}
