import type { Order } from '../data/orders'

export function triageOrder(order: Pick<Order, 'estimatedDeliveryDate'>, referenceDate: string) {
  if (order.estimatedDeliveryDate < referenceDate) {
    return { action: 'check_with_carrier' }
  }

  return { action: 'monitor_delivery' }
}
