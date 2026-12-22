/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon, List, NavigationRow, StatusRow } from '@loconet-web-gateway/ui'

import type { SettingsProblem } from '../../utils/settingsProblems'

export interface ProblemsGroupProps {
  problems: SettingsProblem[]
}

/**
 * What to fix before the latest changes can be saved, each row opening the page to fix it on.
 */
export default function ProblemsGroup({ problems }: ProblemsGroupProps) {
  const count =
    problems.length === 1 ? 'one thing' : `${problems.length} things`
  return (
    <List
      className="settings-problems"
      header={`Fix ${count} to save your changes`}
    >
      {problems.map((problem) => {
        const row = {
          leading: (
            <span className="settings-problem-icon">
              <Icon name="circleAlert" size={20} />
            </span>
          ),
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
  )
}
