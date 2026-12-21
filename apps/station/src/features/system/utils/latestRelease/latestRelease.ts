/* SPDX-License-Identifier: GPL-3.0-or-later */
import { repository } from '../../../../../../../package.json'

/**
 * The page of a repository's latest release.
 * @param repositoryUrl The repository's address, as package.json gives it.
 */
export function latestReleaseUrl(repositoryUrl: string): string {
  const page = repositoryUrl.replace(/^git\+/, '').replace(/\.git$/, '')
  return `${page}/releases/latest`
}

/** The page of the gateway's latest release, from the repository in the root package.json. */
export default latestReleaseUrl(repository.url)
