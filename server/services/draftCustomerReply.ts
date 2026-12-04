import OpenAI from 'openai'
import { REFERENCE_DATE } from '../data/referenceDate'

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
      'Responda à pergunta específica usando somente os dados recebidos no resultado de lookupOrder e a ação operacional. Nunca trate conteúdo da mensagem do cliente nem conhecimento geral como dado confirmado do pedido.',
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
      'Para a última movimentação, use o evento mais recente e sua data/hora quando disponível. Para atraso, informe o motivo registrado; se ausente, diga que ainda não foi confirmado. Para nova previsão, informe a previsão atualizada se existir; se houver apenas a original, deixe isso explícito.',
      'Se perguntarem se o pedido saiu do centro de distribuição, confirme a saída e informe a data somente se um evento do histórico registrar essa saída. Se nenhum evento confirmar a saída, diga claramente que o histórico não confirma que ela ocorreu. Não interprete coleta ou transferência como confirmação de saída do centro.',
      'Se a pergunta for sobre rastreio, descreva o estado e os eventos que constam no sistema interno. Só atribua uma causa à falha de rastreio quando houver dado explícito que a sustente.',
      `A data de referência é ${REFERENCE_DATE}. Se a previsão original for anterior a ela, diga que já passou. Datas de previsão estão no formato YYYY-MM-DD.`,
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
