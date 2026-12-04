import OpenAI from 'openai'

export async function requestOrderLookup(message: string) {
  const client = new OpenAI()

  const response = await client.responses.create({
    model: 'gpt-5-mini',
    instructions:
      'Use lookupOrder somente quando a pergunta for sobre entrega, rastreio, atraso ou movimentações do pedido, por exemplo perguntar se o pedido já saiu do centro de distribuição. A mensagem conterá um código PED- seguido de dígitos; use exatamente um desses códigos nos argumentos. Se a pergunta estiver fora desses assuntos, não solicite ferramenta. Nunca responda fatos de um pedido sem consultar lookupOrder.',
    input: message,
    tool_choice: 'auto',
    parallel_tool_calls: false,
    tools: [
      {
        type: 'function',
        name: 'lookupOrder',
        description: 'Consulta um pedido pelo código informado no relato.',
        strict: true,
        parameters: {
          type: 'object',
          properties: {
            orderCode: { type: 'string' },
          },
          required: ['orderCode'],
          additionalProperties: false,
        },
      },
    ],
  })

  const call = response.output.find((item) => item.type === 'function_call')

  if (!call) {
    return { tool: null, reply: response.output_text }
  }

  return {
    tool: call.name,
    argumentsJson: call.arguments,
    responseId: response.id,
    callId: call.call_id,
  }
}
