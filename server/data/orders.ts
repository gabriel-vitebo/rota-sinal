type OrderStatus = 'in_transit' | 'delivered'

export type Order = {
  code: string
  status: OrderStatus
  estimatedDeliveryDate: string
  updatedEstimatedDeliveryDate?: string
  delayReason?: string
  events: { description: string; occurredAt: string }[]
}

export const orders: Order[] = [
  {
    code: 'PED-1042',
    status: 'in_transit',
    estimatedDeliveryDate: '2026-12-02',
    updatedEstimatedDeliveryDate: '2026-12-05',
    delayReason: 'A transferência entre centros de distribuição levou mais tempo que o previsto.',
    events: [
      { description: 'Pedido coletado no centro de distribuição', occurredAt: '2026-11-30T09:15:00-03:00' },
      { description: 'Objeto em transferência para São Paulo, SP', occurredAt: '2026-12-02T22:18:00-03:00' },
    ],
  },
  {
    code: 'PED-2088',
    status: 'in_transit',
    estimatedDeliveryDate: '2026-12-06',
    events: [
      { description: 'Objeto encaminhado para Campinas, SP', occurredAt: '2026-12-04T08:42:00-03:00' },
    ],
  },
  {
    code: 'PED-3310',
    status: 'delivered',
    estimatedDeliveryDate: '2026-12-02',
    events: [
      { description: 'Entrega confirmada na portaria', occurredAt: '2026-12-02T16:31:00-03:00' },
    ],
  },
]
