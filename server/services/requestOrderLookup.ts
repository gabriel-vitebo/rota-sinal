import OpenAI from 'openai'

export async function requestOrderLookup(message: string) {
  const client = new OpenAI()

  const response = await client.responses.create({
    model: 'gpt-5-mini',
    instructions:
      'Solicite lookupOrder apenas se o relato contiver um código PED- seguido de dígitos. Use o código exatamente como aparece. Se faltar o código, peça-o em português.',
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