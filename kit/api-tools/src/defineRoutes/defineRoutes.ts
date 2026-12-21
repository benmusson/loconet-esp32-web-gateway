/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ApiRoute } from '../types'

/** A route without its tag, which defineRoutes gives it. */
export type UntaggedRoute = Omit<ApiRoute, 'tag'>

/** Routes with a tag added to each. */
export type TaggedRoutes<
  Tag extends string,
  Routes extends readonly UntaggedRoute[],
> = { [Index in keyof Routes]: Routes[Index] & { tag: Tag } }

/**
 * Declare the routes of one tag, keeping their literal types so a client built from the route table knows each
 * operation's parameters, body and responses.
 * @param tag The tag every route is listed under.
 * @param routes The routes.
 * @returns The routes, each with the tag.
 */
export default function defineRoutes<
  const Tag extends string,
  const Routes extends readonly UntaggedRoute[],
>(tag: Tag, routes: Routes): TaggedRoutes<Tag, Routes> {
  return routes.map((route) => ({ ...route, tag })) as TaggedRoutes<Tag, Routes>
}
