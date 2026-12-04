type OrderStatus = 'in_transit' | 'delivered'

export type Order = {
  code: string
  status: OrderStatus
  estimatedDeliveryDate: string
}

export const orders: Order[] = [
  {
    code: 'PED-1042',
    status: 'in_transit',
    estimatedDeliveryDate: '2026-12-02',
  },
]