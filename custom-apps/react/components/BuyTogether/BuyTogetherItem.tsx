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

// Ícone de carrinho do Figma da LF. Usa currentColor para inverter a cor no hover.
const CartIcon = () => (
  <svg
    width="18"
    height="19"
    viewBox="0 0 18 19"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M8.89647 15.6602C8.90224 14.9815 8.65676 14.3286 8.2141 13.8451C7.77143 13.3616 7.1682 13.0876 6.53735 13.0833C5.90662 13.0792 5.30023 13.3452 4.85208 13.8229C4.40397 14.3005 4.15104 14.9503 4.14906 15.6288C4.14708 16.3074 4.39637 16.9589 4.84174 17.4394C5.28697 17.9198 5.89188 18.1901 6.52277 18.1901C7.14848 18.1901 7.74895 17.9242 8.1936 17.4505C8.6381 16.9767 8.89072 16.3332 8.89647 15.6602ZM5.47733 15.6602C5.47156 15.3531 5.58047 15.0564 5.77962 14.8363C5.97878 14.6162 6.25161 14.4912 6.53705 14.4891C6.82264 14.4871 7.09697 14.6082 7.29888 14.8254C7.50076 15.0425 7.61332 15.3376 7.61135 15.6447C7.60938 15.9519 7.49317 16.2453 7.28855 16.4595C7.08408 16.6736 6.8082 16.7907 6.5228 16.7845C6.24557 16.7845 5.97957 16.6661 5.78361 16.4553C5.58749 16.2443 5.47733 15.9584 5.47733 15.6602Z"
      fill="currentColor"
    />
    <path
      d="M15.4513 15.6603C15.4513 14.9893 15.2036 14.3458 14.7624 13.8714C14.3214 13.3969 13.7232 13.1304 13.0993 13.1304C12.4756 13.1304 11.8774 13.3969 11.4362 13.8714C10.9952 14.3458 10.7473 14.9893 10.7473 15.6603C10.7473 16.3313 10.9952 16.9748 11.4362 17.4493C11.8774 17.9236 12.4756 18.1903 13.0993 18.1903C13.7232 18.1903 14.3214 17.9236 14.7624 17.4493C15.2036 16.9748 15.4513 16.3313 15.4513 15.6603ZM12.0541 15.6603C12.0597 15.3639 12.1715 15.0814 12.3664 14.8719C12.5613 14.6623 12.824 14.5418 13.0994 14.536C13.3766 14.536 13.6426 14.6544 13.8386 14.8652C14.0347 15.076 14.1448 15.3621 14.1448 15.6603C14.1507 15.9605 14.0426 16.2502 13.8452 16.4625C13.6479 16.6747 13.3784 16.7913 13.0994 16.7847C12.8221 16.7847 12.5563 16.6662 12.3603 16.4555C12.1642 16.2445 12.0541 15.9586 12.0541 15.6603Z"
      fill="currentColor"
    />
    <path
      d="M16.7798 3.80727H4.10529L3.6043 1.043C3.5727 0.907212 3.50738 0.783192 3.41532 0.68417C3.32327 0.585148 3.20797 0.514885 3.08173 0.480897L0.79506 0.0124333V0.0122699C0.622038 -0.0223711 0.443241 0.0170084 0.296823 0.121913C0.150385 0.226979 0.047848 0.3894 0.011083 0.574522C-0.0206659 0.757859 0.0163996 0.947244 0.114534 1.10101C0.212513 1.25477 0.363357 1.36032 0.533789 1.39447L2.40665 1.76915L3.99637 10.3897V10.3898C4.10635 10.975 4.40015 11.5014 4.82838 11.8812C5.25678 12.2608 5.79344 12.4704 6.34837 12.4747H13.4914C14.0106 12.477 14.5164 12.2977 14.9328 11.964C15.3492 11.6302 15.6535 11.1599 15.7998 10.624L17.4113 4.67397C17.4615 4.46367 17.4215 4.24014 17.3024 4.06495C17.1745 3.89665 16.9816 3.80155 16.7797 3.80727H16.7798ZM14.5367 10.2492C14.4775 10.4966 14.3417 10.7149 14.1516 10.8682C13.9616 11.0215 13.7289 11.1005 13.4914 11.0925H6.3484C6.0973 11.0925 5.85409 10.9992 5.65949 10.8285C5.46505 10.6577 5.33153 10.42 5.28124 10.1554L4.36659 5.21269H15.9086L14.5367 10.2492Z"
      fill="currentColor"
    />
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
