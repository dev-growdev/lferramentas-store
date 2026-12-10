import { useProduct } from 'vtex.product-context'
import { formatCurrency } from '../../utils/pricePix'
import React, { useEffect, useRef, useState } from 'react'
import { useCssHandles } from 'vtex.css-handles'
import { cartSimulationForMultipleItems } from '../PaymentModal/utils/getMultiplePromotionPrice'
import { getDefaultSeller } from '../ProductSummaryImage/modules/seller'
import Skeleton from '../Skeleton'

const CSS_HANDLES = [
  'spotPriceValue',
  'sellingPrice',
  'sellingPriceWithUnitMultiplier',
] as const

type Props = {
  /**
   * Renders the lowest (Pix) price for the whole pack instead of the unit
   * price, e.g. "R$ 47,26/caixa com 2,5kg".
   */
  showUnitMultiplierPrice?: boolean
}

export const CustomPdpSpotPrice = ({ showUnitMultiplierPrice }: Props) => {
  const { handles } = useCssHandles(CSS_HANDLES, {
    migrationFrom: 'vtex.product-price@1.x',
  })
  const { selectedItem } = useProduct() ?? {}
  const seller = getDefaultSeller(selectedItem?.sellers)
  const itemId = selectedItem?.itemId
  const sellerId = seller?.sellerId

  const [pixPrice, setPixPrice] = useState<any>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const lastRequest = useRef<number>(0)

  useEffect(() => {
    if (!itemId || !sellerId) {
      setLoading(false)
      return
    }

    setLoading(true)
    lastRequest.current += 1
    const thisRequest = lastRequest.current

    const itemsForSimulation = [{ id: itemId, quantity: 1, seller: sellerId }]

    cartSimulationForMultipleItems(itemsForSimulation, setPixPrice, '125')
      .catch(() => {
        if (lastRequest.current === thisRequest) setPixPrice(null)
      })
      .then(() => {
        if (lastRequest.current === thisRequest) setLoading(false)
      })
  }, [itemId, sellerId])

  const normalPrice = seller?.commertialOffer?.Price || 0

  const pixFinalPrice =
    pixPrice?.totals?.find((total: any) => total.id === 'Items')?.value /
      100 || 0

  const pixDiscounts =
    pixPrice?.totals?.find((total: any) => total.id === 'Discounts')?.value /
      100 || 0

  // Simulation totals already include the unitMultiplier (e.g. the whole 5kg
  // box), so compare against the pack price and derive the unit price from it.
  const unitMultiplier = selectedItem?.unitMultiplier || 1
  const normalPackPrice = normalPrice * unitMultiplier
  const pixTotalPrice = pixFinalPrice + pixDiscounts

  const lowestPackPrice =
    pixFinalPrice > 0 && pixTotalPrice < normalPackPrice
      ? pixTotalPrice
      : normalPackPrice

  const lowestPrice = lowestPackPrice / unitMultiplier

  if (loading) {
    return showUnitMultiplierPrice ? null : <Skeleton />
  }

  if (!seller) {
    return null
  }

  if (showUnitMultiplierPrice) {
    const measurementUnit = selectedItem?.measurementUnit ?? ''

    return (
      <span className={handles.sellingPrice}>
        <span className={handles.sellingPriceWithUnitMultiplier}>
          {formatCurrency(lowestPackPrice)}
        </span>
        /caixa com {unitMultiplier.toLocaleString('pt-BR')}
        {measurementUnit}
      </span>
    )
  }

  return (
    <span className={handles.spotPriceValue}>
      {formatCurrency(lowestPrice)}
    </span>
  )
}
