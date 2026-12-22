/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { Row } from '@loconet-web-gateway/ui'

import useControllerSearch from '../../hooks/useControllerSearch'
import controllerAddress from '../../utils/controllerAddress'

export interface ControllerChoicesProps {
  address: string
  onPick: (address: string) => void
}

/**
 * A row that searches the network for WLED controllers, then a row for each one found that puts its address in the
 * address field, the one already there checked.
 */
export default function ControllerChoices({
  address,
  onPick,
}: ControllerChoicesProps) {
  const search = useControllerSearch()
  const found = search.data ?? []
  const searched = search.isFetched && !search.isFetching
  return (
    <>
      <Row
        label={search.isFetching ? 'Searching…' : 'Find controllers'}
        tone="accent"
        disabled={search.isFetching}
        onClick={() => search.refetch()}
      />
      {found.map((controller) => {
        const value = controllerAddress(controller)
        return (
          <Row
            key={value}
            label={controller.name || value}
            detail={value}
            accessory="check"
            checked={value === address}
            onClick={() => onPick(value)}
          />
        )
      })}
      {searched && found.length === 0 && (
        <Row
          label="None found"
          detail="Check the controller is on the same Wi-Fi."
        />
      )}
      <ErrorText error={search.error} />
    </>
  )
}
