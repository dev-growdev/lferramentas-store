import React, { useEffect, useState } from 'react'
import { useProduct } from 'vtex.product-context'

import BuyTogetherItem from './BuyTogetherItem'
import type { BuyTogetherItem as Item } from './utils'
import { fetchBuyTogether } from './utils'
import styles from './style.css'

interface Props {
  title?: string
}

/**
 * Compre Junto da PDP.
 * Os produtos vêm do cadastro manual "Mostrar junto" (cross-selling) da VTEX.
 * - Itens sem estoque são removidos automaticamente.
 * - Preço é lido do catálogo a cada carregamento, refletindo ajustes de preço.
 * - "+" adiciona ao carrinho e "-" remove (sem limite de quantidade).
 */
const BuyTogether = ({ title = 'Aproveite e compre junto:' }: Props) => {
  const productContext = useProduct()
  const productId = productContext?.product?.productId
  const [items, setItems] = useState<Item[]>([])

  useEffect(() => {
    if (!productId) return undefined

    const controller =
      typeof AbortController !== 'undefined' ? new AbortController() : null

    setItems([])
    fetchBuyTogether(productId, controller?.signal)
      .then(setItems)
      .catch((error) => {
        if (error?.name !== 'AbortError') {
          console.error('[buy-together] erro ao buscar produtos', error)
        }
      })

    return () => controller?.abort()
  }, [productId])

  if (!items.length) return null

  return (
    <section className={styles.buyTogetherContainer}>
      <h3 className={styles.buyTogetherTitle}>{title}</h3>
      <div className={styles.buyTogetherList}>
        {items.map((item) => (
          <BuyTogetherItem key={item.skuId} item={item} />
        ))}
      </div>
    </section>
  )
}

BuyTogether.schema = {
  title: 'Compre Junto',
  type: 'object',
  properties: {
    title: {
      type: 'string',
      title: 'Título',
      default: 'Aproveite e compre junto:',
    },
  },
}

export default BuyTogether
