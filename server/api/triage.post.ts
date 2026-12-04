import { requestOrderLookup } from '../services/requestOrderLookup'
import { draftCustomerReply } from '../services/draftCustomerReply'
import { triageOrder } from '../services/triageOrder'
import { lookupOrder } from '../utils/lookupOrder'
import { lookupProduct } from '../utils/lookupProduct'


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

  if (requested.tool !== 'lookupOrder' && requested.tool !== 'lookupProduct') {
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

  if (typeof args !== 'object' || args === null || Array.isArray(args)) {
    throw createError({ statusCode: 502, statusMessage: 'Invalid tool arguments' })
  }

  let result: ReturnType<typeof lookupOrder> | ReturnType<typeof lookupProduct>
  let triage: ReturnType<typeof triageOrder> | null = null
  let validatedArguments: { orderCode: string } | { name: string }

  if (requested.tool === 'lookupOrder') {
    const orderCode = 'orderCode' in args ? args.orderCode : undefined
    const codesInMessage: string[] = message.match(/\bPED-\d+\b/g) ?? []

    if (typeof orderCode !== 'string' || !codesInMessage.includes(orderCode)) {
      throw createError({ statusCode: 502, statusMessage: 'Invalid order code from model' })
    }

    validatedArguments = { orderCode }
    const orderResult = lookupOrder(validatedArguments)
    result = orderResult
    triage = orderResult.order?.status === 'in_transit'
      ? triageOrder(orderResult.order, '2026-12-03')
      : null
  } else {
    const name = 'name' in args ? args.name : undefined

    if (typeof name !== 'string' || name.trim() === '') {
      throw createError({ statusCode: 502, statusMessage: 'Invalid product name from model' })
    }

    validatedArguments = { name: name.trim() }
    result = lookupProduct(validatedArguments)
  }

  const reply = await draftCustomerReply({
    responseId: requested.responseId,
    callId: requested.callId,
    toolResult: JSON.stringify({ result, triage }),
  })


  return {
    tool: requested.tool,
    arguments: validatedArguments,
    result,
    triage,
    reply,
  }
})
