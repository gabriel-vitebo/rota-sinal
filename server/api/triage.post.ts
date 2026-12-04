import { requestOrderLookup } from '../services/requestOrderLookup'
import { draftCustomerReply } from '../services/draftCustomerReply'
import { triageOrder } from '../services/triageOrder'
import { lookupOrder } from '../utils/lookupOrder'


export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const message = body?.message

  if (typeof message !== 'string' || message.trim() === '') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid message',
    })
  }

  const requested = await requestOrderLookup(message.trim())

  if (requested.tool === null) {
    return requested
  }

  if (requested.tool !== 'lookupOrder') {
    throw createError({
      statusCode: 502,
      statusMessage: 'Unexpected tool',
    })
  }

  let args: unknown

  try {
    args = JSON.parse(requested.argumentsJson)
  } catch {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid tool arguments',
    })
  }

  const orderCode =
    typeof args === 'object' && args !== null && 'orderCode' in args
      ? args.orderCode
      : undefined

  const codesInMessage: string[] = message.match(/\bPED-\d+\b/g) ?? []

  if (typeof orderCode !== 'string' || !codesInMessage.includes(orderCode)) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid order code from model',
    })
  }

  const result = lookupOrder({ orderCode })

  const triage =
    result.order?.status === 'in_transit'
      ? triageOrder(result.order, '2026-12-03')
      : null

  const reply = await draftCustomerReply({
    responseId: requested.responseId,
    callId: requested.callId,
    toolResult: JSON.stringify({ result, triage }),
  })


  return {
    tool: 'lookupOrder',
    arguments: { orderCode },
    result,
    triage,
    reply,
  }
})