import { products } from '../data/products'

export function lookupProduct({ name }: { name: string }) {
  const normalizedName = name.trim().toLocaleLowerCase('pt-BR')
  const product = products.find((item) =>
    item.name.toLocaleLowerCase('pt-BR').includes(normalizedName),
  )

  if (!product) {
    return { found: false }
  }

  return { found: true, product }
}
