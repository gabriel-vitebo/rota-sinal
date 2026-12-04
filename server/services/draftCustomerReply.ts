import OpenAI from 'openai'

export async function draftCustomerReply({
  responseId,
  callId,
  toolResult,
}: {
  responseId: string
  callId: string
  toolResult: string
}) {
  const client = new OpenAI()

  const response = await client.responses.create({
    model: 'gpt-5-mini',
    previous_response_id: responseId,
    instructions: [
      'Escreva um rascunho curto para o cliente em português do Brasil.',
      'Use apenas os dados recebidos no resultado da ferramenta. Para pedidos, considere também a ação operacional; para produtos, responda diretamente à dúvida usando a ficha consultada.',
      'Evite inventar causas, novas datas de entrega ou ações já realizadas.',
      'Se o pedido não foi encontrado, peça ao cliente para conferir o código.',
      'Retorne apenas o texto do rascunho.',
      'Se a previsão for anterior à data de referência, diga que a previsão original já passou. Se os dados não trouxerem uma nova previsão, informe isso.',
      'Escreva como uma mensagem direta ao cliente, em português do Brasil.',
      'Use termos naturais: diga "em trânsito" para in_transit e "entregue" para delivered.',
      'Evite códigos internos e títulos como "Ação recomendada".',
      'Se a ação for verificar com a transportadora, apresente-a como próximo passo, sem prometer prazo de retorno.',
      'Comece respondendo à principal dúvida do relato do cliente.',
      'Se o cliente disser que o pedido não aparece no rastreio, informe o que consta no sistema interno.',
      'Se os dados consultados não indicarem o motivo da ausência no rastreio, diga que ainda não foi possível confirmá-lo.',
      'Para consultas de produto, não invente características. Quando um atributo estiver null ou ausente na ficha, diga claramente que essa informação não está disponível.',
    ].join(' '),
    input: [
      {
        type: 'function_call_output',
        call_id: callId,
        output: toolResult,
      },
    ],
  })

  return response.output_text
}
