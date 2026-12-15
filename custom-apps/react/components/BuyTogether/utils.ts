export interface CommertialOffer {
  Price: number
  ListPrice: number
  AvailableQuantity: number
  IsAvailable?: boolean
}

export interface CatalogSeller {
  sellerId: string
  sellerDefault: boolean
  commertialOffer: CommertialOffer
}

export interface CatalogItem {
  itemId: string
  name: string
  measurementUnit?: string
  images: Array<{ imageUrl: string; imageText?: string }>
  sellers: CatalogSeller[]
}

export interface CatalogProduct {
  productId: string
  productName: string
  brand: string
  link: string
  linkText: string
  categories?: string[]
  items: CatalogItem[]
}

export interface BuyTogetherItem {
  productId: string
  skuId: string
  sellerId: string
  name: string
  brand: string
  category: string
  link: string
  image: string
  price: number
  measurementUnit: string
}

const isSellerAvailable = (seller: CatalogSeller) => {
  const offer = seller?.commertialOffer

  if (!offer) return false

  return (
    offer.AvailableQuantity > 0 &&
    offer.Price > 0 &&
    offer.IsAvailable !== false
  )
}

/**
 * Monta o item exibido no Compre Junto a partir do primeiro SKU com estoque.
 * Produtos sem nenhum SKU disponível retornam null e são descartados.
 */
export const mapCatalogProduct = (
  product: CatalogProduct
): BuyTogetherItem | null => {
  for (const item of product.items ?? []) {
    const seller =
      item.sellers.find((s) => s.sellerDefault && isSellerAvailable(s)) ??
      item.sellers.find(isSellerAvailable)

    if (!seller) continue

    return {
      productId: product.productId,
      skuId: item.itemId,
      sellerId: seller.sellerId,
      name: product.productName,
      brand: product.brand,
      category: product.categories?.[0] ?? '',
      link: product.linkText ? `/${product.linkText}/p` : product.link,
      image: item.images?.[0]?.imageUrl ?? '',
      price: seller.commertialOffer.Price,
      measurementUnit: item.measurementUnit || 'un',
    }
  }

  return null
}

/**
 * Busca os produtos vinculados como "Mostrar junto" (cross-selling) no catálogo.
 * O fetch é feito sempre no client, então preço e estoque refletem o catálogo atual.
 */
export const fetchBuyTogether = async (
  productId: string,
  signal?: AbortSignal
): Promise<BuyTogetherItem[]> => {
  const response = await fetch(
    `/api/catalog_system/pub/products/crossselling/showtogether/${productId}`,
    { signal, headers: { Accept: 'application/json' } }
  )

  if (!response.ok) return []

  const products: CatalogProduct[] = await response.json()

  if (!Array.isArray(products)) return []

  const seen = new Set<string>()

  return products
    .map(mapCatalogProduct)
    .filter((item): item is BuyTogetherItem => {
      if (!item || item.productId === productId || seen.has(item.skuId)) {
        return false
      }

      seen.add(item.skuId)

      return true
    })
}

export const formatBRL = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const resizeImage = (url: string, size = 140) =>
  url.replace(/\/ids\/(\d+)(?:-\d+-\d+)?\//, `/ids/$1-${size}-${size}/`)
