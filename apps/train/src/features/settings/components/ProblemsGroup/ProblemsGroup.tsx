/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon, List, Row } from '@loconet-web-gateway/ui'

import type { SettingsProblem } from '../../utils/settingsProblems'

export interface ProblemsGroupProps {
  problems: SettingsProblem[]
}

/**
 * What to fix before the settings can be saved, each row opening the page to fix it on.
 */
export default function ProblemsGroup({ problems }: ProblemsGroupProps) {
  const count =
    problems.length === 1 ? 'one thing' : `${problems.length} things`
  return (
    <List className="settings-problems" header={`Fix ${count} to save`}>
      {problems.map((problem) => (
        <Row
          key={problem.path}
          leading={
            <span className="settings-problem-icon">
              <Icon name="circleAlert" size={20} />
            </span>
          }
          label={problem.title}
          error={problem.message}
          href={problem.hash ?? undefined}
          accessory={problem.hash ? 'chevron' : undefined}
        />
      ))}
    </List>
  )
}
