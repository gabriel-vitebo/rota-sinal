import OpenAI from 'openai'

export async function requestOrderLookup(message: string) {
  const client = new OpenAI()

  const response = await client.responses.create({
    model: 'gpt-5-mini',
    instructions:
      'Escolha lookupOrder para dúvidas sobre pedido, entrega ou rastreio; só solicite essa ferramenta se o relato contiver um código PED- seguido de dígitos e use o código exatamente como aparece. Se faltar o código, peça-o em português. Escolha lookupProduct para perguntas sobre características, preço ou categoria de um produto e use o nome citado pelo cliente. Se o nome do produto não estiver claro, peça esclarecimento em português. Não use lookupOrder para perguntas sobre produto nem lookupProduct para dúvidas de pedido.',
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
      {
        type: 'function',
        name: 'lookupProduct',
        description: 'Consulta a ficha de um produto pelo nome informado no relato.',
        strict: true,
        parameters: {
          type: 'object',
          properties: {
            name: { type: 'string' },
          },
          required: ['name'],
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
