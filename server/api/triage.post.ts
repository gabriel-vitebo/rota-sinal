import { requestOrderLookup } from '../services/requestOrderLookup'
import { draftCustomerReply } from '../services/draftCustomerReply'
import { triageOrder } from '../services/triageOrder'
import { lookupOrder } from '../utils/lookupOrder'
import { REFERENCE_DATE } from '../data/referenceDate'

const logisticsTerms = /entrega|pedido|atras|rastre|rastreio|transport|encomenda|movimenta|previs[aã]o|receb/i

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const message = body?.message

  if (typeof message !== 'string' || message.trim() === '') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid message',
    })
  }

  const hasOrderCode = /\bPED-\d+\b/i.test(message)

  if (!hasOrderCode) {
    const isLogisticsQuestion = logisticsTerms.test(message)
    return {
      tool: null,
      reason: isLogisticsQuestion ? 'missing_order_code' : 'out_of_scope',
      reply: isLogisticsQuestion
        ? 'Posso ajudar com entrega, atraso, rastreio e movimentações. Você poderia informar o código do pedido (PED-...)?'
        : 'Este painel atende dúvidas sobre entregas, atrasos, rastreio e movimentações de pedidos.',
    }
  }

  const requested = await requestOrderLookup(message.trim())

  if (requested.tool === null) {
    return {
      tool: null,
      reason: 'out_of_scope',
      reply: 'Este painel atende dúvidas sobre entregas, atrasos, rastreio e movimentações de pedidos.',
    }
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

  if (typeof args !== 'object' || args === null || Array.isArray(args)) {
    throw createError({ statusCode: 502, statusMessage: 'Invalid tool arguments' })
  }

  const orderCode = 'orderCode' in args ? args.orderCode : undefined
  const codesInMessage: string[] = message.match(/\bPED-\d+\b/g) ?? []

  if (typeof orderCode !== 'string' || !codesInMessage.includes(orderCode)) {
    throw createError({ statusCode: 502, statusMessage: 'Invalid order code from model' })
  }

  const validatedArguments = { orderCode }
  const result = lookupOrder(validatedArguments)
  const triage = result.order?.status === 'in_transit'
    ? triageOrder(result.order, REFERENCE_DATE)
    : null

  const reply = await draftCustomerReply({
    responseId: requested.responseId,
    callId: requested.callId,
    toolResult: JSON.stringify({ result, triage }),
  })


  return {
    tool: 'lookupOrder',
    arguments: validatedArguments,
    result,
    triage,
    reply,
  }
})
