import { triageOrder } from '../services/triageOrder'
import { lookupOrder } from '../utils/lookupOrder'
import { REFERENCE_DATE } from '../data/referenceDate'

export default defineEventHandler(() => {
  const existing = lookupOrder({ orderCode: 'PED-1042' })
  const missing = lookupOrder({ orderCode: 'PED-9999' })

  const triage = existing.order
    ? triageOrder(existing.order, REFERENCE_DATE)
    : null

  return { existing, missing, triage }
})
