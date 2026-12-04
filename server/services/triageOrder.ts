import type { Order } from '../data/orders'

export function triageOrder(order: Order, referenceDate: string) {
  if (order.estimatedDeliveryDate < referenceDate) {
    return { action: 'check_with_carrier' }
  }

  return { action: 'monitor_delivery' }
}