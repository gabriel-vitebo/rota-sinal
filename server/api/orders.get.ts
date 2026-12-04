import { triageOrder } from '../services/triageOrder'
import { lookupOrder } from '../utils/lookupOrder'

export default defineEventHandler(() => {
  const existing = lookupOrder({ orderCode: 'PED-1042' })
  const missing = lookupOrder({ orderCode: 'PED-9999' })

  const triage = existing.order
    ? triageOrder(existing.order, '2026-12-03')
    : null

  return { existing, missing, triage }
})