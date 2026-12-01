import React, { useContext, useMemo, useState } from 'react'
import { useOrderItems } from 'vtex.order-items/OrderItems'
import { useOrderForm } from 'vtex.order-manager/OrderForm'
import { usePixel } from 'vtex.pixel-manager'
import { ToastContext } from 'vtex.styleguide'

import type { BuyTogetherItem as Item } from './utils'
import { formatBRL, resizeImage } from './utils'
import styles from './style.css'

interface Props {
  item: Item
}

const CartIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 4h2l2.4 10.2a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2" />
    <circle cx="9.5" cy="19.5" r="1.3" />
    <circle cx="17" cy="19.5" r="1.3" />
    <path d="M12 9.5v3M10.5 11h3" />
  </svg>
)

const BuyTogetherItem = ({ item }: Props) => {
  const { addItems, updateQuantity } = useOrderItems()
  const { orderForm } = useOrderForm()
  const { push } = usePixel()
  const { showToast } = useContext<any>(ToastContext) ?? {}
  const [loading, setLoading] = useState(false)

  const cartItem = useMemo(
    () =>
      orderForm?.items?.find(
        (cart: any) =>
          String(cart.id) === String(item.skuId) &&
          String(cart.seller) === String(item.sellerId)
      ),
    [orderForm, item.skuId, item.sellerId]
  )

  const quantity: number = cartItem?.quantity ?? 0

  const pushPixel = (event: 'addToCart' | 'removeFromCart', qty: number) => {
    push({
      id: 'buy-together',
      event,
      items: [
        {
          skuId: item.skuId,
          variant: item.name,
          price: Math.round(item.price * 100),
          priceIsInt: true,
          name: item.name,
          quantity: qty,
          productId: item.productId,
          productRefId: '',
          brand: item.brand,
          category: item.category.replace(/^\/|\/$/g, ''),
          detailUrl: item.link,
          imageUrl: item.image,
          referenceId: [],
        },
      ],
    } as any)
  }

  const notify = (message: string, type: 'success' | 'error' = 'success') =>
    showToast?.({ message, duration: 2000, type })

  const handleAdd = async () => {
    if (loading) return
    setLoading(true)
    try {
      await addItems([
        { id: Number(item.skuId), quantity: 1, seller: item.sellerId },
      ])
      pushPixel('addToCart', 1)
      notify('Item adicionado ao carrinho')
    } catch (error) {
      console.error('[buy-together] erro ao adicionar item', error)
      notify('Erro ao adicionar o produto ao carrinho. Tente novamente.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = async (newQuantity: number) => {
    if (loading || newQuantity < 0) return
    setLoading(true)
    try {
      await updateQuantity({
        ...(cartItem?.uniqueId
          ? { uniqueId: cartItem.uniqueId }
          : { id: item.skuId, seller: item.sellerId }),
        quantity: newQuantity,
      } as any)

      if (newQuantity > quantity) {
        pushPixel('addToCart', newQuantity - quantity)
      } else {
        pushPixel('removeFromCart', quantity - newQuantity)
      }

      if (newQuantity === 0) notify('Item removido do carrinho')
    } catch (error) {
      console.error('[buy-together] erro ao atualizar quantidade', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.buyTogetherItem}>
      <a className={styles.buyTogetherImageLink} href={item.link}>
        <img
          className={styles.buyTogetherImage}
          src={resizeImage(item.image)}
          alt={item.name}
          loading="lazy"
          width={70}
          height={70}
        />
      </a>

      <div className={styles.buyTogetherInfo}>
        <a className={styles.buyTogetherName} href={item.link} title={item.name}>
          {item.name}
        </a>

        <div className={styles.buyTogetherFooter}>
          <span className={styles.buyTogetherPrice}>
            + {formatBRL(item.price)}/{item.measurementUnit}
          </span>

          {quantity > 0 ? (
            <div
              className={`${styles.buyTogetherQuantity} ${
                loading ? styles.buyTogetherIsLoading : ''
              }`}
            >
              <button
                type="button"
                className={styles.buyTogetherQuantityButton}
                onClick={() => handleChange(quantity - 1)}
                disabled={loading}
                aria-label="Diminuir quantidade"
              >
                -
              </button>
              <span className={styles.buyTogetherQuantityValue}>{quantity}</span>
              <button
                type="button"
                className={styles.buyTogetherQuantityButton}
                onClick={() => handleChange(quantity + 1)}
                disabled={loading}
                aria-label="Aumentar quantidade"
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={`${styles.buyTogetherAddButton} ${
                loading ? styles.buyTogetherIsLoading : ''
              }`}
              onClick={handleAdd}
              disabled={loading}
              aria-label={`Adicionar ${item.name} ao carrinho`}
            >
              <CartIcon />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default BuyTogetherItem
