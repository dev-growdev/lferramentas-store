import React from 'react'
import { useProduct } from 'vtex.product-context'

import getSelectedItem from '../../utils/getSelectedItem'

type Props = {
  measurementUnits: string[]
  /**
   * Units that only match when the SKU is sold in packs (unitMultiplier > 1),
   * e.g. electrodes registered per "kg" but sold in 5kg boxes.
   */
  multiplierMeasurementUnits?: string[]
  type: 'show' | 'hide'
  Then?: React.FC
  Else?: React.FC
}

const ConditionaMeasurementUnit: React.FC<Props> = ({
  measurementUnits,
  multiplierMeasurementUnits = [],
  type,
  Then,
  Else,
}) => {
  const item = getSelectedItem(useProduct())
  const currentMeasurementUnit = item?.measurementUnit

  if (!currentMeasurementUnit) return null

  const unitMultiplier = item?.unitMultiplier ?? 1

  const hasMeasurementUnit =
    measurementUnits.includes(currentMeasurementUnit) ||
    (unitMultiplier > 1 &&
      multiplierMeasurementUnits.includes(currentMeasurementUnit))

  const thenComponent = <>{Then ? <Then /> : null}</>
  const elseComponent = <>{Else ? <Else /> : null}</>

  if (type === 'show')
    return <>{hasMeasurementUnit ? thenComponent : elseComponent}</>

  if (type === 'hide')
    return <>{!hasMeasurementUnit ? thenComponent : elseComponent}</>

  return null
}

export default ConditionaMeasurementUnit
