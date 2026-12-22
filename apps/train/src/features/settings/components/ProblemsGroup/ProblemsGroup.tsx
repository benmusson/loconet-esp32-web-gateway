/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon, List, NavigationRow, StatusRow } from '@loconet-web-gateway/ui'

import settingsPath from '../../utils/settingsPath'
import type { SettingsProblem } from '../../utils/settingsProblems'

export interface ProblemsGroupProps {
  problems: SettingsProblem[]
  unassigned: number[]
}

const alert = (
  <span className="settings-problem-icon">
    <Icon name="circleAlert" size={20} />
  </span>
)

/**
 * What needs looking at: what to fix before the latest changes can be saved, each row opening the page to fix it on,
 * and the sections the train passed that no place uses, which open the places.
 */
export default function ProblemsGroup({
  problems,
  unassigned,
}: ProblemsGroupProps) {
  const count =
    problems.length === 1 ? 'one thing' : `${problems.length} things`
  return (
    <>
      {problems.length > 0 && (
        <List
          className="settings-problems"
          header={`Fix ${count} to save your changes`}
        >
          {problems.map((problem) => {
            const row = {
              leading: alert,
              label: problem.title,
              error: problem.message,
            }
            return problem.link ? (
              <NavigationRow key={problem.path} {...row} href={problem.link} />
            ) : (
              <StatusRow key={problem.path} {...row} />
            )
          })}
        </List>
      )}
      {unassigned.length > 0 && (
        <List className="settings-problems" header="Sections with no place">
          {unassigned.map((address) => (
            <NavigationRow
              key={address}
              leading={alert}
              label={`Section ${address}`}
              error="The train passed it, but no place uses it."
              href={settingsPath('places')}
            />
          ))}
        </List>
      )}
    </>
  )
}
