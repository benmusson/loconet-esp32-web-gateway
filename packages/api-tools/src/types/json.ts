/* SPDX-License-Identifier: GPL-3.0-or-later */
export type Json =
  null | boolean | number | string | Json[] | { [key: string]: Json }

export type JsonObject = { [key: string]: Json }
