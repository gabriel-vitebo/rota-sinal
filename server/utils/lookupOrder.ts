import { orders } from '../data/orders'

export function lookupOrder({ orderCode }: { orderCode: string }) {
  const order = orders.find((order) => order.code === orderCode)

  if (!order) {
    return { found: false }
  }

  return { found: true, order }
}